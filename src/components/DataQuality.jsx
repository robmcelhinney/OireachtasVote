import React from "react";
import { Link } from "react-router-dom";
import currentDail from "../info.json";

const DataQuality = ({ info, members, house }) => {
  const excluded = info.excludedDivisions;
  const duplicates = info.duplicateVoters;
  const incomplete = info.incompleteMembers;
  const missingChecks = ![excluded, duplicates, incomplete].every(Array.isArray);
  const memberNames = new Map(members.map(member => [String(member.member_id), member.fullName]));
  const memberLabel = id => memberNames.get(String(id)) ? `${memberNames.get(String(id))} (${id})` : String(id);

  return (
    <section className="dataQuality" aria-labelledby="data-quality-heading">
      <h2 id="data-quality-heading">Data quality</h2>
      <p>Data snapshot created: <strong>{info.dateCreated || "Date unavailable"}</strong></p>
      {house === "dail" && Number(info.dail) < Number(currentDail.dail) && <p>Most older Dáil sessions have missing data, so their figures may not be correct.</p>}
      {Array.isArray(excluded) && excluded.length > 0 && <p><strong>{excluded.length} divisions excluded.</strong> Totals and percentages cover only the remaining divisions.</p>}
      {Array.isArray(incomplete) && incomplete.length > 0 && <p><strong>{incomplete.length} member records have incomplete fields.</strong></p>}
      {Array.isArray(duplicates) && duplicates.length > 0 && <p><strong>{duplicates.length} duplicate voter records.</strong> These voters were counted once for participation.</p>}
      <p><Link to="/data-information">About this data</Link></p>
      <details>
        <summary>View recorded data quality details</summary>
        {missingChecks && <p>Data-quality checks {house === "dail" ? "were not recorded for this Dáil snapshot" : "are not fully recorded for this snapshot"}.</p>}
        {Array.isArray(excluded) ? (
          <div>
            <p>Excluded divisions: <strong>{excluded.length}</strong></p>
            {excluded.length > 0 && <ul>{excluded.map((division, index) => (
              <li key={index}><span className="qualityUri">{division.uri}</span> — {division.reason}</li>
            ))}</ul>}
          </div>
        ) : null}
        {Array.isArray(incomplete) ? (
          <div>
            <p>Members with incomplete fields: <strong>{incomplete.length}</strong></p>
            {incomplete.length > 0 && <ul>{incomplete.map((member, index) => (
              <li key={index}>{memberLabel(member.member_id)}: {member.fields.join(", ")}</li>
            ))}</ul>}
          </div>
        ) : null}
        {Array.isArray(duplicates) ? (
          <div>
            <p>Duplicate voter records: <strong>{duplicates.length}</strong>{duplicates.length > 0 && ". These voters were counted once for participation."}</p>
            {duplicates.length > 0 && <ul>{duplicates.map((voter, index) => (
              <li key={index}>{memberLabel(voter.member_id)} — <span className="qualityUri">{voter.uri}</span></li>
            ))}</ul>}
          </div>
        ) : null}
      </details>
    </section>
  );
};

export default DataQuality;
