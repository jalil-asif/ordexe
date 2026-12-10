"use client";

import dynamic from "next/dynamic";

// An unknown address inside the signed-in app. Its code is loaded only when a 404 is drawn: a not-found file is part
// of every page of the app, so a page written out here would weigh on all of them.
export default dynamic(() => import("@/components/layouts/AdminNotFound"));
