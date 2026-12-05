import React from 'react';
import { useParams } from 'react-router-dom';
import current_info from '../info.json';
import MainPage from "./MainPage";
import SessionSelection from "./SessionSelection";


function Session() {
	const { id: dail_session } = useParams();
	const dail_array = Array.from({length: current_info.dail},
		(v, k) => k+1);

	if (!dail_array.includes(Number(dail_session))){
		return <SessionSelection dail_session={dail_session}/>
	}
	return <MainPage session={Number(dail_session)}/>
}

export default Session;
