module.exports = {
	preset: '@wordpress/jest-preset-default',
	fakeTimers: {
		enableGlobally: true,
	},
	verbose: true,
	setupFilesAfterEnv: [ '<rootDir>/config/jest-before.js' ],
	transformIgnorePatterns: [
		'node_modules/(?!(@wordpress|parsel-js|three)/)',
	],
	// Packages nest their own copies of @wordpress/hooks. Share one, as WordPress does, so
	// filters added by @wordpress/block-editor apply when @wordpress/blocks saves.
	moduleNameMapper: {
		'^@wordpress/hooks$': '<rootDir>/node_modules/@wordpress/hooks',
	},
};
