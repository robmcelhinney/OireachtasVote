import React from "react";
import currentDail from "../info.json";

const DataQuality = ({ info, members, house }) => {
  const excluded = info.excludedDivisions;
  const duplicates = info.duplicateVoters;
  const incomplete = info.incompleteMembers;
  const memberNames = new Map(members.map(member => [String(member.member_id), member.fullName]));
  const memberLabel = id => memberNames.get(String(id)) ? `${memberNames.get(String(id))} (${id})` : String(id);

  return (
    <section className="dataQuality" aria-labelledby="data-quality-heading">
      <h2 id="data-quality-heading">Data quality</h2>
      <p>Data snapshot created: <strong>{info.dateCreated || "Date unavailable"}</strong></p>
      {house === "dail" && Number(info.dail) < Number(currentDail.dail) && <p>Most older Dáil sessions have missing data, so their figures may not be correct.</p>}
      {Array.isArray(excluded) && excluded.length > 0 && <p><strong>{excluded.length} divisions excluded.</strong> Totals and percentages cover only the remaining divisions.</p>}
      <p>Quality metadata describes issues recorded when this snapshot was generated. Missing metadata is not proof that the data has no issues.</p>
      <details>
        <summary>View recorded data quality details</summary>
        {Array.isArray(excluded) ? (
          <div>
            <p>Excluded divisions: <strong>{excluded.length}</strong></p>
            {excluded.length > 0 && <ul>{excluded.map((division, index) => (
              <li key={index}><span className="qualityUri">{division.uri}</span> — {division.reason}</li>
            ))}</ul>}
          </div>
        ) : <p>Excluded division metadata is unavailable.</p>}
        {Array.isArray(incomplete) ? (
          <div>
            <p>Members with incomplete fields: <strong>{incomplete.length}</strong></p>
            {incomplete.length > 0 && <ul>{incomplete.map((member, index) => (
              <li key={index}>{memberLabel(member.member_id)}: {member.fields.join(", ")}</li>
            ))}</ul>}
          </div>
        ) : <p>Incomplete member metadata is unavailable.</p>}
        {Array.isArray(duplicates) ? (
          <div>
            <p>Duplicate voter records: <strong>{duplicates.length}</strong>{duplicates.length > 0 && ". These voters were counted once for participation."}</p>
            {duplicates.length > 0 && <ul>{duplicates.map((voter, index) => (
              <li key={index}>{memberLabel(voter.member_id)} — <span className="qualityUri">{voter.uri}</span></li>
            ))}</ul>}
          </div>
        ) : <p>Duplicate voter metadata is unavailable.</p>}
      </details>
    </section>
  );
};

export default DataQuality;
