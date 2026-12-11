declare global {
	// one line of a release in the version history dialog
	type VersionChange = {
		type: 'new' | 'fix' | 'improvement';
		text: string | ({ hr: string } & Partial<Record<'en', string>>); // Croatian required, other languages fall back to it
		dev?: boolean;   // only shown in development builds (default false)
	};

	// one git commit of a release, as git has it
	type VersionCommit = {
		hash: string;       // short hash
		date: string;       // 'YYYY-MM-DD' (author date)
		message: string;    // the commit subject
	};

	// a release: version number, day, commits, changes
	type VersionEntry = {
		version: string;
		date: string;              // 'YYYY-MM-DD' (the day of its last commit; 'YYYY-MM' still works), formatted by releaseDate
		commits?: VersionCommit[]; // the release's commits, oldest first
		changes: VersionChange[];
	};
}

export {};
