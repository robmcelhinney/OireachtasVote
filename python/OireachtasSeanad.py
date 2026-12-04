#!/usr/bin/env python3
"""Generate current Seanad participation data from the Oireachtas API.

Run from the repository root: python3 python/OireachtasSeanad.py
A division is eligible when it falls within a membership, inclusive of both
reported dates. The Cathaoirleach's office dates are excluded except for an
actual recorded vote (for example, a casting vote). The API does not identify
who presided over each division, so temporary chairs cannot be excluded.
"""

import json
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


def main():
    houses = [r["house"] for r in fetch_all("houses", chamber="seanad")]
    current = max((h for h in houses if h["dateRange"]["end"] is None),
                  key=lambda h: int(h["houseNo"]))
    house_no = int(current["houseNo"])
    dates = current["dateRange"]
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
    for result in api_members:
        person = result["member"]
        code = person["memberCode"]
        if not code or code in members:
            raise ValueError(f"Missing or duplicate member code: {code!r}")
        terms = [entry["membership"] for entry in person["memberships"]
                 if entry["membership"]["house"]["houseCode"] == "seanad"
                 and int(entry["membership"]["house"]["houseNo"]) == house_no]
        if not terms:
            raise ValueError(f"No membership in current Seanad for {code}")
        latest = max(terms, key=lambda term: term["dateRange"]["start"])
        party = max((p["party"] for term in terms for p in term["parties"]),
                    key=lambda p: p["dateRange"]["start"])
        represented = latest["represents"]
        if not represented:
            raise ValueError(f"No panel or nomination for {code}")
        chair_terms = [office["office"]["dateRange"] for term in terms
                       for office in term["offices"]
                       if office["office"]["officeName"]["showAs"] == "Cathaoirleach"]
        members[code] = {
            "member_id": code, "fullName": person["fullName"],
            "firstName": person["firstName"], "lastName": person["lastName"],
            "constituency": represented[-1]["represent"]["showAs"],
            "party": party["showAs"], "office": False,
            "ceannComhairle": bool(chair_terms), "votes": 0, "total_votes": 0,
            "total_days": 0, "percentVotes": 0, "percent_days": 0,
        }
        memberships[code] = [term["dateRange"] for term in terms]
        chairs[code] = chair_terms
        names[person["fullName"].replace(".", "")].append(code)

    voted_days = defaultdict(set)
    eligible_days = defaultdict(set)
    seen_divisions = set()
    for result in api_divisions:
        division = result["division"]
        if int(division["house"]["houseNo"]) != house_no:
            continue
        uri = division["uri"]
        if uri in seen_divisions:
            raise ValueError(f"Duplicate division: {uri}")
        seen_divisions.add(uri)
        day = division["date"]
        voters = set()
        for vote_type in ("taVotes", "nilVotes", "staonVotes"):
            tally = division["tallies"][vote_type]
            if not tally:
                continue
            for entry in tally["members"]:
                voter = entry["member"]
                code = voter["memberCode"]
                if not code:
                    # API names are normally "Surname, Firstname.".
                    name = voter["showAs"].rstrip(".")
                    if ", " in name:
                        last, first = name.split(", ", 1)
                        name = first + " " + last
                    matches = names[name.replace(".", "")]
                    if len(matches) != 1:
                        raise ValueError(f"Cannot uniquely resolve voter {voter!r} in {uri}")
                    code = matches[0]
                if code not in members or code in voters:
                    raise ValueError(f"Unknown or duplicate voter {code!r} in {uri}")
                if not any(in_range(day, term) for term in memberships[code]):
                    raise ValueError(f"Vote outside reported membership: {code} in {uri}")
                voters.add(code)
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
    info = {
        "seanad": house_no, "dailStartDate": dates["start"],
        "dailEndDate": dates["end"] or "2099-01-01", "totalVotes": len(seen_divisions),
        "dateCreated": datetime.now().strftime("%d/%m/%Y %H:%M:%S"),
        "parties": parties,
        "partyAverages": dict(sorted(averages.items(), key=lambda item: item[1])),
        "partyMedian": dict(sorted(medians.items(), key=lambda item: item[1])),
    }
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for filename, data in (("info.json", info), ("members.json", list(members.values()))):
        with (OUTPUT / filename).open("w", encoding="utf-8") as output:
            json.dump(data, output, ensure_ascii=False, indent=4)
            output.write("\n")
    print(f"Generated Seanad {house_no}: {len(members)} members, {len(seen_divisions)} divisions")


if __name__ == "__main__":
    main()
