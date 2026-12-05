import React from 'react';
import {Link} from 'react-router-dom'
import info from '../info.json';
import seanadInfo from '../seanad/info.json';
import ordinal from "ordinal";
import { historicSeanadSessions } from "./SeanadPage";


const SessionSelection = (props) => {

	const linkLists = () => {
		const dail_array = Array.from({length: info.dail}, (v, k) => k+1);
		return dail_array.map((n) => {
			return <li key={n}><Link to={"/session/" + n}>{ordinal(n)} Dáil</Link></li>;
		});
	};

	const noMatch = () => {
		if (props.dail_session === null) {
			return <h3 className={"noMatch"}>Page Not Found.</h3>;
		}
		if (props.dail_session !== undefined) {
			return <h3 className={"noMatch"}>No match for <code>{props.dail_session}</code></h3>;
		}
	};

	return (
		<>
			<div className={"maincontent container"}>
				<div className={"sessionHeader text-align-centre sessionIntro"}>
					{noMatch()}
					<h1>Historic sessions</h1>
					<p>Choose a Dáil or Seanad session below.</p>
					<h2>Dáil</h2>
					<p className={"sessionDisclaimer"}>
						Most older Dáil sessions are missing data so they are not always correct.
						(Usually when a TD&apos;s name is recorded in English but their voting record uses their name as Gaeilge or they are recorded as John P. Murphy in the voting record instead of John Patrick Murphy.)
					</p>
				</div>
				<div className={"dail_session_ul"}>
					<ul className={"dail_session_list"}>
						{linkLists()}
					</ul>
				</div>
				<div className={"sessionHeader text-align-centre"}>
					<h2>Seanad</h2>
					{Object.keys(historicSeanadSessions).length === 0 && (
						<p>No historic Seanad voting data is currently available.</p>
					)}
				</div>
				<div className={"dail_session_ul"}>
					<ul className={"dail_session_list"}>
						{Object.keys(historicSeanadSessions).filter((n) => Number(n) !== Number(seanadInfo.seanad)).sort((a, b) => Number(a) - Number(b)).map((n) => (
							<li key={n}><Link to={"/seanad/" + n}>{ordinal(Number(n))} Seanad</Link></li>
						))}
						<li><Link to="/seanad">{ordinal(Number(seanadInfo.seanad))} Seanad</Link></li>
					</ul>
				</div>
			</div>
		</>
	)
};


export default SessionSelection;
