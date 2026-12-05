import React, { Suspense, lazy } from "react";
import {HashRouter as Router, Route, Routes} from 'react-router-dom'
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
								<Routes>
									<Route path="/" element={<MainPage />}/>
									<Route path="/session/:id/*" element={<FilterSession />}/>
									<Route path="/session/*" element={<FilterSession />}/>
									<Route path="/attendance/seanad" element={<SeanadPanelView />}/>
									<Route path="/attendance/*" element={<AttendanceMap />}/>
									<Route path="/seanad/:id" element={<SeanadPage />}/>
									<Route path="/seanad" element={<SeanadPage />}/>
									<Route path="/data-information" element={<DataInformation />}/>
									<Route path="*" element={<SessionSelection />} />
								</Routes>
							</main>
							<Footer />
						</Router>
					</div>
				</Suspense>
		)
	}
}

export default App;
