declare global {
	// one line of a release in the version history dialog
	type VersionChange = {
		type: 'new' | 'fix' | 'improvement';
		text: string;
		admin?: boolean; // only shown to admins (default false)
	};

	// a release: version number, month (as shown), changes
	type VersionEntry = {
		version: string;
		date: string;
		changes: VersionChange[];
	};
}

export {};
