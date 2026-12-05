declare global {
	// one line of a release in the version history dialog
	type VersionChange = {
		type: 'new' | 'fix' | 'improvement';
		text: string | ({ hr: string } & Partial<Record<'en', string>>); // Croatian required, other languages fall back to it
		dev?: boolean;   // only shown in development builds (default false)
	};

	// a release: version number, month, changes
	type VersionEntry = {
		version: string;
		date: string;       // 'YYYY-MM', formatted for the current language (releaseDate)
		commits?: string[]; // short git hashes of the release's commits, oldest first
		changes: VersionChange[];
	};
}

export {};
