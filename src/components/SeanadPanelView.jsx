import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import ordinal from "ordinal";
import info from "../seanad/info.json";
import members from "../seanad/members.json";
import Table from "./Table";

const SeanadPanelView = () => {
  const [panel, setPanel] = useState("");
  const panels = useMemo(() => Array.from(new Set(members.map((member) => member.constituency).filter(Boolean))).sort(), []);
  const ranking = useMemo(() => panels.map((name) => {
    const eligible = members.filter((member) => member.constituency === name && !member.ceannComhairle && member.total_votes > 0);
    return { name, count: eligible.length, average: eligible.length ? eligible.reduce((sum, member) => sum + member.percentVotes, 0) / eligible.length : null };
  }).filter((result) => result.average !== null).sort((a, b) => b.average - a.average || a.name.localeCompare(b.name)), [panels]);

  return <div className="maincontent container">
    <h1 className="mainHeader">Seanad voting participation by panel</h1>
    <p><Link to="/attendance">Dáil</Link> | <strong>Seanad</strong></p>
    <p>{ordinal(info.seanad)} Seanad. Seanad seats are filled through vocational panels, universities and nominations, not Dáil constituencies, so they cannot be shown on a constituency map.</p>
    <p>Each score is the average voting participation of eligible senators in that panel or nomination group. The Cathaoirleach and senators with no eligible votes are excluded; partial-term senators are included. Participation is not a measure of overall parliamentary attendance.</p>
    <div className="attendanceRanking"><table>
      <thead><tr><th scope="col">Rank</th><th scope="col">Panel or nomination</th><th scope="col">Senators</th><th scope="col">Average</th></tr></thead>
      <tbody>{ranking.map((result, index) => <tr key={result.name}><td>{index + 1}</td><td><button type="button" onClick={() => setPanel(result.name)}>{result.name}</button></td><td>{result.count}</td><td>{result.average.toFixed(1)}%</td></tr>)}</tbody>
    </table></div>
    <h2>Senators by panel</h2>
    <label>Panel or nomination {" "}<select value={panel} onChange={(event) => setPanel(event.target.value)}><option value="">All</option>{panels.map((name) => <option key={name} value={name}>{name}</option>)}</select></label>
    <Table key={panel} members={panel ? members.filter((member) => member.constituency === panel) : members} info={info} house="seanad" />
    <p>An eligible-votes label indicates fewer eligible votes than the session total, including due to a partial term or time as Cathaoirleach. N/A means no eligible votes.</p>
  </div>;
};

export default SeanadPanelView;
