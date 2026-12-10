"use client";

import dynamic from "next/dynamic";

// Loads the page only when a 404 is drawn. A not-found file is part of every
// page of the app, so a page imported straight into it would weigh on all of them.
export default dynamic(() => import("./MarketingNotFound"));
