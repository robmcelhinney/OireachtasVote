import React, {useEffect, useState} from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import PartyValueList from "./PartyValueList";



const Info = ({info, includeZeroVotes = false}) => {
	const [medians, setMedians] = useState(
		[]
	);
	const [averages, setAverages] = useState(
		[]
	);

	useEffect(() => {
		if (info.partyMedian !== undefined) {
			setMedians(info.partyMedian);
		}
		if (info.partyAverages !== undefined) {
			setAverages(info.partyAverages);
		}
	}, [info]);

	return (
		<Card className="infoCard">
			<CardContent className="infoCardTop">
				<Typography variant="h5" component="h2"
							className="infoCardHeader">
					Party Voting Medians*
				</Typography>
			</CardContent>
			<CardContent>
				<PartyValueList dict={medians}/>
			</CardContent>

			<CardContent className="infoCardTop">
				<Typography variant="h5" component="h2"
							className="infoCardHeader">
					Party Voting Averages*
				</Typography>
			</CardContent>
			<CardContent>
				<PartyValueList dict={averages}/>
				<p id={"averages-exemption"}>{includeZeroVotes ? "*Party averages and medians include members with eligible votes, even if they cast none." : "*Party Averages & Medians exclude any members without votes."}</p>
			</CardContent>
		</Card>
	);
};

export default Info;
