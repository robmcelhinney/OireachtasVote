import React from "react";

const DataInformation = () => (
  <article className="maincontent container">
    <h1 className="mainHeader">Data information</h1>
    <h2>Source and snapshots</h2>
    <p>Voting and membership data comes from the <a href="https://data.oireachtas.ie/">Oireachtas Open Data API</a>. This site uses generated snapshots, not live data. Each voting-record page shows when its snapshot was created.</p>
    <h2>Voting participation</h2>
    <p>Participation is the percentage of recorded divisions in which a member voted, relative to the votes counted as available to them during the session. Tá, Níl and recorded abstentions count as participation. It is not a measure of attendance or other parliamentary work. A partial-term member may have fewer available votes.</p>
    <p>Dáil constituency scores average TDs’ participation percentages and exclude the Ceann Comhairle. Seanad panel scores exclude the Cathaoirleach and senators with no eligible votes. These averages include partial-term members.</p>
    <h2>Data quality and historic records</h2>
    <p>Older records can be incomplete or difficult to match to members, including where names are recorded differently. A missing vote is not necessarily evidence that a member was absent. Missing quality metadata does not mean that a snapshot is complete.</p>
    <p>Dáil snapshots do not currently include the checks listed below. Seanad snapshots record these checks when generated:</p>
    <ul className="dataInformationList">
      <li><strong>Excluded divisions:</strong> votes omitted from the Seanad calculation because their voter records could not be reliably attributed or the tallies were incomplete. Percentages cover the remaining divisions.</li>
      <li><strong>Incomplete member fields:</strong> member records missing a party or panel.</li>
      <li><strong>Duplicate voter records:</strong> a member listed more than once in a division; the member is counted once for participation.</li>
    </ul>
    <p>For Seanad voting, the recorded Cathaoirleach’s term is excluded from their eligible votes unless they cast a recorded vote. The data does not identify temporary chairs for each division. Older Seanad terms without reliably attributable divisions are not currently shown.</p>
  </article>
);

export default DataInformation;
