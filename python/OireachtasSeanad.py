#!/usr/bin/env python3
"""Generate Seanad participation data from the Oireachtas API.

Run from the repository root: python3 python/OireachtasSeanad.py
A division is eligible when it falls within a membership, inclusive of both
reported dates. The Cathaoirleach's office dates are excluded except for an
actual recorded vote (for example, a casting vote). The API does not identify
who presided over each division, so temporary chairs cannot be excluded.

Historical divisions with incomplete tallies, unresolved voters or inconsistent
membership dates are excluded from the calculation, with reasons in
info.excludedDivisions and on stderr. Members with missing party or panel data
retain an empty field; info.incompleteMembers identifies those records.
"""

import argparse
import json
import sys
import unicodedata
from collections import defaultdict
from datetime import datetime
from pathlib import Path
from statistics import mean, median
from urllib.parse import urlencode
from urllib.request import urlopen

BASE_URL = "https://api.oireachtas.ie/v1/"
OUTPUT = Path(__file__).resolve().parent.parent / "src" / "seanad"


def fetch_all(endpoint, **params):
    """Fetch every result and reject incomplete or inconsistent responses."""
    results = []
    expected = None
    while expected is None or len(results) < expected:
        query = urlencode({**params, "limit": 100, "skip": len(results)})
        with urlopen(BASE_URL + endpoint + "?" + query, timeout=120) as response:
            data = json.load(response)
        count = data["head"]["counts"]["resultCount"]
        if expected is None:
            expected = count
        elif count != expected:
            raise ValueError(f"{endpoint}: result count changed during pagination")
        page = data["results"]
        if not page and len(results) < expected:
            raise ValueError(f"{endpoint}: incomplete API response")
        results.extend(page)
        if len(results) > expected:
            raise ValueError(f"{endpoint}: API returned too many results")
    return results


def in_range(day, date_range):
    return date_range["start"] <= day and (not date_range["end"] or day <= date_range["end"])


def name_key(name):
    """Normalize punctuation and titles without guessing a different name."""
    name = unicodedata.normalize("NFKD", name.casefold())
    return "".join(c for c in name if c.isalnum())


def voter_name(name):
    name = name.rstrip(".")
    if ", " in name:
        last, first = name.split(", ", 1)
        name = first + " " + last
    return name_key(name)


def generate(house, current):
    house_no = int(house["houseNo"])
    dates = house["dateRange"]
    common = {"chamber": "seanad", "house_no": house_no}
    api_members = fetch_all("members", **common, date_start="1900-01-01")
    api_parties = fetch_all("parties", **common)
    division_params = {"chamber": "seanad", "chamber_type": "house",
                       "date_start": dates["start"], "outcome": ""}
    if dates["end"]:
        division_params["date_end"] = dates["end"]
    api_divisions = fetch_all("divisions", **division_params)

    members = {}
    memberships = {}
    chairs = {}
    names = defaultdict(list)
    incomplete_members = []
    for result in api_members:
        person = result["member"]
        code = person["memberCode"]
        if not code or code in members:
            raise ValueError(f"Missing or duplicate member code: {code!r}")
        terms = [entry["membership"] for entry in person["memberships"]
                 if entry["membership"]["house"]["houseCode"] == "seanad"
                 and int(entry["membership"]["house"]["houseNo"]) == house_no]
        if not terms:
            raise ValueError(f"No membership in Seanad {house_no} for {code}")
        latest = max(terms, key=lambda term: term["dateRange"]["start"])
        party = max((p["party"] for term in terms for p in term["parties"]),
                    key=lambda p: p["dateRange"]["start"], default=None)
        represented = latest["represents"]
        missing = []
        if not party:
            missing.append("party")
        if not represented:
            missing.append("constituency")
        if missing:
            incomplete_members.append({"member_id": code, "fields": missing})
        chair_terms = [office["office"]["dateRange"] for term in terms
                       for office in term["offices"]
                       if office["office"]["officeName"]["showAs"] == "Cathaoirleach"]
        members[code] = {
            "member_id": code, "fullName": person["fullName"],
            "firstName": person["firstName"], "lastName": person["lastName"],
            "constituency": represented[-1]["represent"]["showAs"] if represented else "",
            "party": party["showAs"] if party else "", "office": False,
            "ceannComhairle": bool(chair_terms), "votes": 0, "total_votes": 0,
            "total_days": 0, "percentVotes": 0, "percent_days": 0,
        }
        memberships[code] = [term["dateRange"] for term in terms]
        chairs[code] = chair_terms
        names[name_key(person["fullName"])].append(code)
        for title in ("Dr ", "Professor ", "Prof "):
            if person["fullName"].startswith(title):
                names[name_key(person["fullName"][len(title):])].append(code)

    voted_days = defaultdict(set)
    eligible_days = defaultdict(set)
    seen_divisions = set()
    excluded_divisions = []
    duplicate_voters = []
    for result in api_divisions:
        division = result["division"]
        if int(division["house"]["houseNo"]) != house_no:
            continue
        uri = division["uri"]
        if uri in seen_divisions:
            raise ValueError(f"Duplicate division: {uri}")
        seen_divisions.add(uri)
        day = division["date"]
        voters = {}
        problem = None
        division_duplicates = []
        for vote_type in ("taVotes", "nilVotes", "staonVotes"):
            tally = division["tallies"][vote_type]
            if not tally:
                continue
            entries = tally.get("members") or []
            if tally["tally"] != len(entries):
                problem = f"{vote_type}: tally {tally['tally']} but {len(entries)} named voters"
                break
            for entry in entries:
                voter = entry["member"]
                code = voter["memberCode"]
                matches = names[voter_name(voter["showAs"])]
                if not code or code not in members:
                    if len(matches) != 1:
                        problem = f"cannot uniquely resolve voter {voter!r}"
                        break
                    code = matches[0]
                elif len(matches) == 1 and matches[0] != code:
                    problem = f"voter name conflicts with member code: {voter!r}"
                    break
                if not any(in_range(day, term) for term in memberships[code]):
                    problem = f"vote outside reported membership: {code}"
                    break
                if code in voters:
                    if voters[code] != voter_name(voter["showAs"]):
                        problem = f"conflicting names for member code: {voter!r}"
                        break
                    # Both sides list the same voter: participation is certain
                    # even though the side is not. Count only once.
                    division_duplicates.append({"uri": uri, "member_id": code})
                voters[code] = voter_name(voter["showAs"])
            if problem:
                break
        if not voters and not problem:
            problem = "no named voters"
        if problem:
            excluded_divisions.append({"uri": uri, "reason": problem})
            continue
        duplicate_voters.extend(division_duplicates)
        for code, member in members.items():
            if not any(in_range(day, term) for term in memberships[code]):
                continue
            # A recorded vote remains eligible even during chair tenure.
            if code not in voters and any(in_range(day, term) for term in chairs[code]):
                continue
            member["total_votes"] += 1
            eligible_days[code].add(day)
            if code in voters:
                member["votes"] += 1
                voted_days[code].add(day)

    parties = [{"value": r["party"]["partyCode"], "label": r["party"]["showAs"]}
               for r in api_parties]
    party_scores = defaultdict(list)
    for code, member in members.items():
        eligible = member["total_votes"]
        days = len(eligible_days[code])
        member["total_days"] = days
        member["percentVotes"] = round(100 * member["votes"] / eligible, 2) if eligible else 0
        member["percent_days"] = round(100 * len(voted_days[code]) / days, 2) if days else 0
        if eligible:
            party_scores[member["party"]].append(member["percentVotes"])
    averages = {party: round(mean(scores), 2) for party, scores in party_scores.items()}
    medians = {party: round(median(scores), 2) for party, scores in party_scores.items()}
    if len(seen_divisions) == len(excluded_divisions):
        raise ValueError("no divisions with complete, attributable voting data")
    info = {
        "seanad": house_no, "dailStartDate": dates["start"],
        "dailEndDate": dates["end"] or "2099-01-01",
        "totalVotes": len(seen_divisions) - len(excluded_divisions),
        "dateCreated": datetime.now().strftime("%d/%m/%Y %H:%M:%S"),
        "parties": parties,
        "partyAverages": dict(sorted(averages.items(), key=lambda item: item[1])),
        "partyMedian": dict(sorted(medians.items(), key=lambda item: item[1])),
        "excludedDivisions": excluded_divisions,
        "duplicateVoters": duplicate_voters,
        "incompleteMembers": incomplete_members,
    }
    output_dir = OUTPUT if current else OUTPUT / "history"
    prefix = "" if current else str(house_no)
    output_dir.mkdir(parents=True, exist_ok=True)
    for filename, data in (("info.json", info), ("members.json", list(members.values()))):
        with (output_dir / (prefix + filename)).open("w", encoding="utf-8") as output:
            json.dump(data, output, ensure_ascii=False, indent=4)
            output.write("\n")
    print(f"Generated Seanad {house_no}: {len(members)} members, "
          f"{info['totalVotes']} divisions; excluded {len(excluded_divisions)}")
    if excluded_divisions or duplicate_voters or incomplete_members:
        print(f"Seanad {house_no}: {len(excluded_divisions)} excluded divisions, "
              f"{len(duplicate_voters)} duplicate voters, "
              f"{len(incomplete_members)} members with missing data; see info JSON",
              file=sys.stderr)


def main():
    parser = argparse.ArgumentParser(description=__doc__,
                                     formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--current", action="store_true",
                        help="refresh the current Seanad (the default without options)")
    parser.add_argument("--history", action="store_true",
                        help="refresh all historical Seanads with available voting data")
    parser.add_argument("--all", action="store_true",
                        help="refresh both current and historical Seanads")
    parser.add_argument("--term", type=int, action="append", metavar="NUMBER",
                        help="refresh a specific Seanad number; may be repeated")
    args = parser.parse_args()
    houses = [r["house"] for r in fetch_all("houses", chamber="seanad")]
    current = max((h for h in houses if h["dateRange"]["end"] is None),
                  key=lambda h: int(h["houseNo"]))
    by_number = {int(h["houseNo"]): h for h in houses}
    requested = set(args.term or [])
    unknown = requested - by_number.keys()
    if unknown:
        parser.error("unknown Seanad number(s): " + ", ".join(map(str, sorted(unknown))))
    if args.history or args.all:
        requested.update(number for number, house in by_number.items() if house is not current)
    if args.current or args.all or not (args.history or args.term):
        requested.add(int(current["houseNo"]))
    failures = []
    for number in sorted(requested, reverse=True):
        try:
            generate(by_number[number], by_number[number] is current)
        except (KeyError, TypeError, ValueError, OSError) as exc:
            failures.append(number)
            print(f"Seanad {number} unavailable: {exc}", file=sys.stderr)
    if failures:
        raise SystemExit("Failed Seanad terms: " + ", ".join(map(str, failures)))


if __name__ == "__main__":
    main()
