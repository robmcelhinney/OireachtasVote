import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import constituencies from "../constituencies/33.json";
import info from "../data/33info.json";
import members from "../data/33members.json";
import Table from "./Table";

const normalize = (value) => String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const colours = ["#eff3ff", "#bdd7e7", "#6baed6", "#3182bd", "#08519c"];
const colourFor = (percent) => colours[Math.min(4, Math.floor(percent / 20))];

const AttendanceMap = () => {
  const [selected, setSelected] = useState("");
  const [hovered, setHovered] = useState("");
  const results = useMemo(() => {
    const groups = new Map();
    members.forEach((member) => {
      if (member.ceannComhairle || member.party === "Ceann Comhairle" || typeof member.percentVotes !== "number" || !Number.isFinite(member.percentVotes)) return;
      const key = normalize(member.constituency);
      if (!key) return;
      const group = groups.get(key) || { name: member.constituency, total: 0, count: 0 };
      group.total += member.percentVotes;
      group.count += 1;
      groups.set(key, group);
    });
    return Array.from(groups, ([key, group]) => ({ key, ...group, average: group.total / group.count }))
      .sort((a, b) => b.average - a.average || a.name.localeCompare(b.name));
  }, []);
  const byConstituency = useMemo(() => new Map(results.map((result) => [result.key, result])), [results]);
  const selectedResult = byConstituency.get(selected);
  const hoveredResult = byConstituency.get(hovered);
  const hoveredMembers = hovered ? members.filter((member) => normalize(member.constituency) === hovered) : [];
  document.title = "Constituency voting participation - Oireachtas Vote";

  return (
    <div className="maincontent container attendancePage">
      <h1 className="mainHeader">Voting participation by constituency</h1>
      <p><strong>Dáil</strong> | <Link to="/attendance/seanad">Seanad</Link></p>
      <p>33rd Dáil (2020–2024). The map uses the available constituency boundaries for this Dáil; current boundaries are not available.</p>
      <p>Each score is the average of its TDs’ voting participation percentages, including partial-term TDs. The Ceann Comhairle is excluded. Voting participation is not a measure of overall parliamentary attendance.</p>
      <div className="attendanceLayout">
        <div>
          <div className="attendanceLegend" aria-label="Voting participation colour scale">
            {colours.map((colour, index) => <span key={colour}><i style={{ background: colour }} />{index * 20}–{index === 4 ? 100 : (index + 1) * 20}%</span>)}
            <span><i className="attendanceNoData" />No data</span>
          </div>
          <p aria-live="polite">{selectedResult ? `${selectedResult.name}: ${selectedResult.average.toFixed(1)}% (${selectedResult.count} TD${selectedResult.count === 1 ? "" : "s"})` : "Select a constituency on the map or in the ranking."}</p>
          <div className="participationMapContainer">
          <svg className="attendanceMap" viewBox="0 0 850 760" role="img" aria-label="33rd Dáil constituencies coloured by average voting participation">
            {constituencies[33].filter((constituency) => constituency.id !== "dublin").map((constituency) => {
              const key = normalize(constituency.id);
              const result = byConstituency.get(key);
              return <path key={key} d={constituency.path} transform={constituency.transform}
                fill={result ? colourFor(result.average) : "#c7c7c7"} stroke={selected === key ? "#ed6a19" : "#333"} strokeWidth={selected === key ? 3 : 1}
                tabIndex={result ? 0 : undefined} role={result ? "button" : undefined}
                aria-label={result ? `${result.name}: ${result.average.toFixed(1)}%` : `${constituency.id}: no data`}
                aria-describedby={hovered === key ? "constituency-preview" : undefined}
                onMouseEnter={result ? () => setHovered(key) : undefined}
                onMouseLeave={result ? () => setHovered("") : undefined}
                onFocus={result ? () => setHovered(key) : undefined}
                onBlur={result ? () => setHovered("") : undefined}
                onClick={result ? () => setSelected(key) : undefined}
                onKeyDown={result ? (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSelected(key); } } : undefined}>
                <title>{result ? `${result.name}: ${result.average.toFixed(1)}%` : `${constituency.id}: no data`}</title>
              </path>;
            })}
          </svg>
          {hoveredResult && <div className="constituencyPreview" id="constituency-preview" role="tooltip">
            <strong>{hoveredResult.name}</strong>
            {hoveredMembers.map((member) => <div key={member.member_id}>{member.fullName}{member.ceannComhairle || member.party === "Ceann Comhairle" ? " (Ceann Comhairle)" : ""}</div>)}
          </div>}
          </div>
          {selectedResult && <section aria-label={`${selectedResult.name} TDs`}>
            <h2>{selectedResult.name} TDs</h2>
            <p>All TDs who represented this constituency during the 33rd Dáil, including the Ceann Comhairle where applicable.</p>
            <Table key={selected} members={members.filter((member) => normalize(member.constituency) === selected)} info={info} />
          </section>}
        </div>
        <div className="attendanceRanking">
          <h2>Constituency ranking</h2>
          <table>
            <thead><tr><th scope="col">Rank</th><th scope="col">Constituency</th><th scope="col">Average</th></tr></thead>
            <tbody>{results.map((result, index) => <tr key={result.key}>
              <td>{index + 1}</td><td><button type="button" onClick={() => setSelected(result.key)}>{result.name}</button></td><td>{result.average.toFixed(1)}%</td>
            </tr>)}</tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AttendanceMap;
