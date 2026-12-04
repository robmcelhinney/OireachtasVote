import React from "react";
import ordinal from "ordinal";
import { Link } from "react-router-dom";
import info from "../seanad/info.json";
import members from "../seanad/members.json";
import Table from "./Table";
import Info from "./Info";

const historicInfo = import.meta.glob("../seanad/history/*info.json", { eager: true, import: "default" });
const historicMembers = import.meta.glob("../seanad/history/*members.json", { eager: true, import: "default" });

export const historicSeanadSessions = Object.entries(historicInfo).reduce((sessions, [path, sessionInfo]) => {
  const match = path.match(/\/([1-9]\d*)info\.json$/);
  if (match) {
    const membersPath = path.replace(/info\.json$/, "members.json");
    if (historicMembers[membersPath]) {
      sessions[match[1]] = { info: sessionInfo, members: historicMembers[membersPath] };
    }
  }
  return sessions;
}, Object.create(null));

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return Number.isNaN(date.getTime()) ? dateString : date.toLocaleDateString("en-IE");
};

const SeanadPage = ({ match }) => {
  const session = match.params.id;
  const data = session === undefined ? { info, members } : historicSeanadSessions[session];

  if (!data) {
    return (
      <div className="maincontent container">
        <h1>Seanad voting data unavailable</h1>
        <p>No historic Seanad voting data is available for session <code>{session}</code>.</p>
        <Link to="/session/">View available historic sessions</Link>
      </div>
    );
  }

  const { info: sessionInfo, members: sessionMembers } = data;
  return (
  <div className="maincontent container">
    <div className="mainHero">
      <h1 className="mainHeader">Senator Voting Record - {ordinal(Number(sessionInfo.seanad))} Seanad</h1>
      <h3 className="subHeader">
        {formatDate(sessionInfo.dailStartDate)} - {sessionInfo.dailEndDate === "2099-01-01" ? "Present" : formatDate(sessionInfo.dailEndDate)}
      </h3>
      <p className="sessionStat">Data source: <a href="https://data.oireachtas.ie/">data.oireachtas.ie</a></p>
      <p className="sessionStat">Total votes during session: <strong>{sessionInfo.totalVotes}</strong></p>
      {sessionInfo.excludedDivisions && sessionInfo.excludedDivisions.length > 0 && <p>Data incomplete: {sessionInfo.excludedDivisions.length} divisions were excluded because the published voter records could not be reliably attributed. The totals and percentages cover only the remaining divisions.</p>}
      {sessionInfo.totalVotes === 0 && <p>No reliably attributable votes are available for this session.</p>}
      <p>Participation is the percentage of recorded votes in which a senator voted, out of the votes available during their membership. It is not a measure of attendance or other parliamentary work. Votes during a senator’s recorded term as Cathaoirleach are excluded unless they voted; temporary chairs cannot be identified in the data.</p>
    </div>
    <Table key={session || "current"} members={sessionMembers} info={sessionInfo} house="seanad" />
    <p>A dagger (†) marks a senator with fewer eligible votes than the session total, including because of a partial term or time as Cathaoirleach. Hover over the symbol for their eligible vote count. N/A means there were no eligible votes.</p>
    <Info info={sessionInfo} includeZeroVotes />
    <p><span className="should_be">*should be*</span> Accurate as of {sessionInfo.dateCreated}</p>
  </div>
  );
};

export default SeanadPage;
