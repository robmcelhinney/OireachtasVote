import React, { Suspense, lazy } from "react";
import {HashRouter as Router, Route, Switch} from 'react-router-dom'
import SiteHeader from "./SiteHeader";
import Footer from "./Footer";

const MainPage = lazy(() => import("./MainPage"));
const FilterSession = lazy(() => import("./FilterSession"));
const SessionSelection = lazy(() => import("./SessionSelection"));
const AttendanceMap = lazy(() => import("./AttendanceMap"));
const SeanadPage = lazy(() => import("./SeanadPage"));
const SeanadPanelView = lazy(() => import("./SeanadPanelView"));
const DataInformation = lazy(() => import("./DataInformation"));

class App extends React.Component {
	render() {
		return (
				<Suspense fallback={<div className={"maincontent container"}>Ag lódáil...</div>}>
					<div className="appShell">
						<Router basename='/'>
							<SiteHeader />
							<main className="appMain">
								<Switch>
									<Route path="/" exact component={MainPage}/>
									<Route path="/session/:id" component={FilterSession}/>
									<Route path="/session/" component={FilterSession}/>
									<Route path="/attendance/seanad" exact component={SeanadPanelView}/>
									<Route path="/attendance" component={AttendanceMap}/>
									<Route path="/seanad/:id" exact component={SeanadPage}/>
									<Route path="/seanad" exact component={SeanadPage}/>
									<Route path="/data-information" exact component={DataInformation}/>
									<Route path="*" component={SessionSelection} status={404} />
								</Switch>
							</main>
							<Footer />
						</Router>
					</div>
				</Suspense>
		)
	}
}

export default App;
