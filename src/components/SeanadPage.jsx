import React from "react";
import ordinal from "ordinal";
import info from "../seanad/info.json";
import members from "../seanad/members.json";
import Table from "./Table";
import Info from "./Info";

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return Number.isNaN(date.getTime()) ? dateString : date.toLocaleDateString("en-IE");
};

const SeanadPage = () => (
  <div className="maincontent container">
    <div className="mainHero">
      <h1 className="mainHeader">Senator Voting Record - {ordinal(Number(info.seanad))} Seanad</h1>
      <h3 className="subHeader">
        {formatDate(info.dailStartDate)} - {info.dailEndDate === "2099-01-01" ? "Present" : formatDate(info.dailEndDate)}
      </h3>
      <p className="sessionStat">Data source: <a href="https://data.oireachtas.ie/">data.oireachtas.ie</a></p>
      <p className="sessionStat">Total votes during session: <strong>{info.totalVotes}</strong></p>
      <p>Participation is the percentage of recorded votes in which a senator voted, out of the votes available during their membership. It is not a measure of attendance or other parliamentary work. Votes during a senator’s recorded term as Cathaoirleach are excluded unless they voted; temporary chairs cannot be identified in the data.</p>
    </div>
    <Table members={members} info={info} house="seanad" />
    <p>A dagger (†) marks a senator with fewer eligible votes than the session total, including because of a partial term or time as Cathaoirleach. Hover over the symbol for their eligible vote count. N/A means there were no eligible votes.</p>
    <Info info={info} includeZeroVotes />
    <p><span className="should_be">*should be*</span> Accurate as of {info.dateCreated}</p>
  </div>
);

export default SeanadPage;
