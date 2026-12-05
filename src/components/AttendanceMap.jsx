import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import constituencies33 from "../constituencies/33.json";
import constituencies34 from "../constituencies/34.json";
import northernIreland from "../constituencies/northern-ireland-34.json";
import info33 from "../data/33info.json";
import members33 from "../data/33members.json";
import info34 from "../data/34info.json";
import members34 from "../data/34members.json";
import Table from "./Table";

const normalize = (value) => String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const colours = ["#eff3ff", "#bdd7e7", "#6baed6", "#3182bd", "#08519c"];
const colourFor = (percent) => colours[Math.min(4, Math.floor(percent / 20))];
const isDublin = (constituency) => constituency.id.startsWith("Dublin ") || constituency.id === "Dún Laoghaire";

const AttendanceMap = () => {
  const [selected, setSelected] = useState("");
  const [dail, setDail] = useState(34);
  const [showDublin, setShowDublin] = useState(false);
  const members = dail === 34 ? members34 : members33;
  const info = dail === 34 ? info34 : info33;
  const constituencies = dail === 34 ? constituencies34.constituencies : constituencies33[33].filter((constituency) => constituency.id !== "dublin");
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
  }, [members]);
  const byConstituency = useMemo(() => new Map(results.map((result) => [result.key, result])), [results]);
  const selectedResult = byConstituency.get(selected);
  const hoveredResult = byConstituency.get(hovered);
  const hoveredMembers = hovered ? members.filter((member) => normalize(member.constituency) === hovered) : [];
  document.title = "Constituency voting participation - Oireachtas Vote";
  const selectConstituency = (result) => {
    setSelected(result.key);
    if (!isDublin({ id: result.name })) setShowDublin(false);
  };
  const paths = (items) => items.map((constituency) => {
    const key = normalize(constituency.id);
    const result = byConstituency.get(key);
    return <path key={key} d={constituency.path} transform={constituency.transform} fillRule="evenodd"
      fill={result ? colourFor(result.average) : "#c7c7c7"} stroke={selected === key ? "#ed6a19" : "#333"} strokeWidth={selected === key ? 3 : 1}
      vectorEffect="non-scaling-stroke"
      tabIndex={result ? 0 : undefined} role={result ? "button" : undefined}
      aria-label={result ? `${result.name}: ${result.average.toFixed(1)}%` : `${constituency.id}: no data`}
      aria-describedby={hovered === key ? "constituency-preview" : undefined}
      onMouseEnter={result ? () => setHovered(key) : undefined}
      onMouseLeave={result ? () => setHovered("") : undefined}
      onFocus={result ? () => setHovered(key) : undefined}
      onBlur={result ? () => setHovered("") : undefined}
      onClick={result ? () => selectConstituency(result) : undefined}
      onKeyDown={result ? (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); selectConstituency(result); } } : undefined}>
      <title>{result ? `${result.name}: ${result.average.toFixed(1)}%` : `${constituency.id}: no data`}</title>
    </path>;
  });

  return (
    <div className="maincontent container attendancePage">
      <h1 className="mainHeader">Voting participation by constituency</h1>
      <p><strong>Dáil</strong> | <Link to="/attendance/seanad">Seanad</Link></p>
      <label htmlFor="attendance-dail">Dáil: </label>
      <select id="attendance-dail" value={dail} onChange={(event) => { setDail(Number(event.target.value)); setSelected(""); setHovered(""); setShowDublin(false); }}>
        <option value={34}>34th Dáil (current)</option>
        <option value={33}>33rd Dáil (2020–2024)</option>
      </select>
      <p>{dail === 34 ? "34th Dáil (2024–present)." : "33rd Dáil (2020–2024)."} Boundaries are for visual reference, not legal use.</p>
      <p>Each score is the average of its TDs’ voting participation percentages, including partial-term TDs. The Ceann Comhairle is excluded. Voting participation is not a measure of overall parliamentary attendance.</p>
      <div className="attendanceLayout">
        <div>
          <div className="attendanceLegend" aria-label="Voting participation colour scale">
            {colours.map((colour, index) => <span key={colour}><i style={{ background: colour }} />{index * 20}–{index === 4 ? 100 : (index + 1) * 20}%</span>)}
            <span><i className="attendanceNoData" />No data</span>
          </div>
          <p aria-live="polite">{selectedResult ? `${selectedResult.name}: ${selectedResult.average.toFixed(1)}% (${selectedResult.count} TD${selectedResult.count === 1 ? "" : "s"})` : "Select a constituency on the map or in the ranking."}</p>
          <div className="participationMapContainer">
          <svg className="attendanceMap" viewBox={dail === 34 ? constituencies34.viewBox : "0 0 850 760"} role="img" aria-label={`${dail}${dail === 34 ? "th" : "rd"} Dáil constituencies coloured by average voting participation`}>
            {dail === 34 && <path d={northernIreland.path} fill="#c7c7c7" fillRule="evenodd" stroke="#555" vectorEffect="non-scaling-stroke" aria-label="Northern Ireland: no Dáil constituencies"><title>Northern Ireland: no Dáil constituencies</title></path>}
            {paths(dail === 34 ? constituencies.filter((constituency) => !isDublin(constituency)) : constituencies)}
            {dail === 34 && <g role="button" tabIndex={0} aria-label={`${showDublin ? "Hide" : "Show"} Dublin constituency detail`} aria-expanded={showDublin}
              onClick={() => setShowDublin((visible) => !visible)}
              onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setShowDublin((visible) => !visible); } }}>
              <title>{showDublin ? "Hide" : "Show"} Dublin constituency detail</title>
              {constituencies.filter(isDublin).map((constituency) => <path key={constituency.id} d={constituency.path} fill="#ffb85c" fillRule="evenodd" />)}
            </g>}
          </svg>
          {dail === 34 && <p>Select the highlighted Dublin area to {showDublin ? "hide" : "show"} its constituencies below.</p>}
          {dail === 34 && showDublin && <>
            <h2>Dublin detail</h2>
            <svg className="attendanceMap" viewBox={constituencies34.dublinViewBox} role="img" aria-label="Dublin constituencies, enlarged">
              {paths(constituencies.filter(isDublin))}
            </svg>
          </>}
          {hoveredResult && <div className="constituencyPreview" style={{ position: "fixed", top: 80, right: 16 }} id="constituency-preview" role="tooltip">
            <strong>{hoveredResult.name}</strong>
            {hoveredMembers.map((member) => <div key={member.member_id}>{member.fullName}{member.ceannComhairle || member.party === "Ceann Comhairle" ? " (Ceann Comhairle)" : ""}</div>)}
          </div>}
          </div>
          {selectedResult && <section aria-label={`${selectedResult.name} TDs`}>
            <h2>{selectedResult.name} TDs</h2>
            <p>All TDs who represented this constituency during the {dail}{dail === 34 ? "th" : "rd"} Dáil, including the Ceann Comhairle where applicable.</p>
            <Table key={`${dail}-${selected}`} members={members.filter((member) => normalize(member.constituency) === selected)} info={info} />
          </section>}
        </div>
        <div className="attendanceRanking">
          <h2>Constituency ranking</h2>
          <table>
            <thead><tr><th scope="col">Rank</th><th scope="col">Constituency</th><th scope="col">Average</th></tr></thead>
            <tbody>{results.map((result, index) => <tr key={result.key}>
              <td>{index + 1}</td><td><button type="button" onClick={() => selectConstituency(result)}>{result.name}</button></td><td>{result.average.toFixed(1)}%</td>
            </tr>)}</tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AttendanceMap;
