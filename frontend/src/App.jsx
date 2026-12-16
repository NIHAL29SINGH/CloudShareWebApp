import {BrowserRouter, Route, Routes} from "react-router-dom";
import Landing from "./pages/Landing.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Upload from "./pages/Upload.jsx";
import MyFiles from "./pages/MyFiles.jsx";
import Subscription from "./pages/Subscription.jsx";
import Transactions from "./pages/Transactions.jsx";
import {
    RedirectToSignIn,
    SignedIn,
    SignedOut,
    useAuth
} from "@clerk/clerk-react";
import {useEffect} from "react";
import {Toaster} from "react-hot-toast";
import {UserCreditsProvider} from "./context/UserCreditsContext.jsx";
import PublicFileView from "./pages/PublicFileView.jsx";
import {setGetToken} from "./util/apiClient";
import useTheme from "./hooks/useTheme.js";

const App = () => {
    const {getToken} = useAuth();
    const {theme} = useTheme();

    useEffect(() => {
        setGetToken(getToken);
    }, [getToken]);

    return (
        <UserCreditsProvider>
            <BrowserRouter>
                <Toaster theme={theme} />

                <Routes>

                    <Route path="/" element={<Landing />} />

                    <Route
                        path="/dashboard"
                        element={
                            <>
                                <SignedIn>
                                    <Dashboard />
                                </SignedIn>
                                <SignedOut>
                                    <RedirectToSignIn />
                                </SignedOut>
                            </>
                        }
                    />

                    <Route
                        path="/upload"
                        element={
                            <>
                                <SignedIn>
                                    <Upload />
                                </SignedIn>
                                <SignedOut>
                                    <RedirectToSignIn />
                                </SignedOut>
                            </>
                        }
                    />

                    <Route
                        path="/my-files"
                        element={
                            <>
                                <SignedIn>
                                    <MyFiles />
                                </SignedIn>
                                <SignedOut>
                                    <RedirectToSignIn />
                                </SignedOut>
                            </>
                        }
                    />

                    <Route
                        path="/subscriptions"
                        element={
                            <>
                                <SignedIn>
                                    <Subscription />
                                </SignedIn>
                                <SignedOut>
                                    <RedirectToSignIn />
                                </SignedOut>
                            </>
                        }
                    />

                    <Route
                        path="/transactions"
                        element={
                            <>
                                <SignedIn>
                                    <Transactions />
                                </SignedIn>
                                <SignedOut>
                                    <RedirectToSignIn />
                                </SignedOut>
                            </>
                        }
                    />

                    <Route
                        path="file/:fileId"
                        element={<PublicFileView />}
                    />

                    <Route
                        path="/*"
                        element={<RedirectToSignIn />}
                    />

                </Routes>
            </BrowserRouter>
        </UserCreditsProvider>
    );
};

export default App;