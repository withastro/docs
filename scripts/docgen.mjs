// @ts-check

import fs from 'fs';
// @ts-expect-error — Untyped npm package
import jsdoc from 'jsdoc-api';

// Fill this in to test a response locally, with fetching.
const STUB = ``; // fs.readFileSync('/PATH/TO/MONOREPO/astro/packages/astro/src/types/public/config.ts', {encoding: 'utf-8'});

/**
 * Get the frontmatter, imports, and dev-only warning shared by all generated pages.
 * @param {string} title
 */
function getHeader(title) {
	return `---
# NOTE: This file is auto-generated from 'scripts/docgen.mjs'
# Do not make edits to it directly, they will be overwritten.
# Instead, change this file: https://github.com/withastro/astro/blob/main/packages/astro/src/types/public/config.ts
# Translators, please remove this note and the <DontEditWarning/> component.

title: ${title}
i18nReady: true
githubURL: https://github.com/withastro/astro/blob/main/packages/astro/src/types/public/config.ts
---

import Since from '~/components/Since.astro'
import DontEditWarning from '~/components/DontEditWarning.astro'

<DontEditWarning />

`;
}

const CONFIG_INTRO = `The following reference covers all supported configuration options in Astro. To learn more about configuring Astro, read our [configuration overview guide](/en/guides/configuring-astro/).

\`\`\`js
// astro.config.mjs
import { defineConfig } from 'astro/config'

export default defineConfig({
  // your configuration options here...
})
\`\`\`

`;

const FOOTER = ``;

/**
 * The `@name` tag (parsed as `longname`) of the heading introducing the legacy flags page.
 * Options prefixed with `legacy.` are documented on that page instead of the configuration reference.
 */
const LEGACY_NAME = 'legacy';
const LEGACY_PREFIX = `${LEGACY_NAME}.`;

/**
 * The simple demo does not rely on the TypeScript compiler API; instead, it parses the
 * source file directly.  It uses the default parser configuration.
 */
export async function run() {
	const sourceBranch = process.env.SOURCE_BRANCH || 'main';
	const sourceRepo = process.env.SOURCE_REPO || 'withastro/astro';

	let task = 'Fetch `src/types/public/config.ts` from ' + sourceRepo + '#' + sourceBranch;
	console.time(task);

	const inputBuffer =
		STUB ||
		(await fetch(
			`https://raw.githubusercontent.com/${sourceRepo}/${sourceBranch}/packages/astro/src/types/public/config.ts`
		).then((r) => r.text()));

	console.timeEnd(task);
	task = 'Parse types and generate configuration reference';
	console.time(task);

	// Get all `@docs` JSDoc comments in the file.
	const allComments = [
		...inputBuffer.matchAll(/\/\*\*\s*\n([^*]|\*[^/])*@docs([^*]|\*[^/])*\*\//g),
	];
	const allCommentsInput = allComments
		.map((m) => m[0])
		.filter((c) => c.includes('* @docs'))
		.join('\n\n');

	const allParsedComments = (await jsdoc.explain({ source: allCommentsInput })).filter(
		(/** @type {any} */ data) => data.tags
	);

	let configResult = ``;
	let legacyIntro = ``;
	let legacyResult = ``;

	for (const comment of allParsedComments) {
		if (!comment.name) {
			throw new Error(`Missing @docs JSDoc tag: @name`);
		}

		if (comment.longname === LEGACY_NAME) {
			// The page title comes from the frontmatter, so only the description is used, as an intro.
			legacyIntro = comment.description?.trim() ? `${comment.description.trim()}\n\n` : ``;
		} else if (comment.longname.startsWith(LEGACY_PREFIX)) {
			// Legacy flags get their own page, where each flag is a top-level section.
			const heading = getHeading(comment, 2).replace(LEGACY_PREFIX, '');
			legacyResult += renderComment(comment, heading);
		} else {
			configResult += renderComment(comment, getHeading(comment));
		}
	}

	// Without an intro, the source is likely missing the legacy object entirely,
	// so it should fail instead of overwriting the page with an empty one.
	if (!legacyIntro) {
		throw new Error(`Missing @docs JSDoc comment with a description for @name ${LEGACY_NAME}`);
	}

	configResult = `${formatLinks(configResult, 'configuration-reference').trimEnd()}\n`;
	legacyResult = formatLinks(legacyIntro + legacyResult, 'legacy-flags');

	console.timeEnd(task);
	task = 'Update configuration-reference.mdx';
	console.time(task);

	fs.writeFileSync(
		'src/content/docs/en/reference/configuration-reference.mdx',
		getHeader('Configuration Reference') + CONFIG_INTRO + configResult + FOOTER,
		'utf8'
	);

	console.timeEnd(task);
	task = 'Update legacy-flags.mdx';
	console.time(task);

	fs.writeFileSync(
		'src/content/docs/en/reference/legacy-flags.mdx',
		getHeader('Legacy flags') + legacyResult + FOOTER,
		'utf8'
	);

	console.timeEnd(task);
}

/**
 * Render a parsed `@docs` comment as a Markdown section.
 * @param {any} comment
 * @param {string} heading
 */
function renderComment(comment, heading) {
	const sections = [
		getDeprecatedAside(comment.deprecated),
		getCommentProperties(comment),
		comment.description?.trim() || undefined,
		comment.see
			? `**See Also:**\n${comment.see.map((/** @type {any} */ s) => `- ${s}`.trim()).join('\n')}`
			: undefined,
	].filter((l) => l !== undefined);
	return `${heading}\n${sections.map((s) => `${s.trim()}\n\n`).join('')}`;
}

/**
 * Make links to docs relative, and links to anchors on the current page self-referencing.
 * @param {string} content
 * @param {string} page The slug of the generated page in `src/content/docs/en/reference/`.
 */
function formatLinks(content, page) {
	return (
		content
			// Make any links to docs relative instead of absolute.
			.replace(/https:\/\/docs\.astro\.build\//g, '/')
			// Make self-referencing anchor links relative
			.replace(new RegExp(`(?<=\\]\\()\\/en\\/reference\\/${page}\\/#([^)\\s]+)`, 'g'), '#$1')
	);
}

/**
 * Create a string of ### to create a Markdown heading for the given level.
 * @param {number} headingLevel
 */
function h(headingLevel) {
	return Array.from({ length: headingLevel }).fill('#').join('');
}

/**
 * Get a Markdown heading of the correct level for this comment.
 * @param {{ kind: string | undefined; longname: string }} comment
 * @param {number} [defaultLevel] The heading level used when the comment has no `@kind` tag.
 */
function getHeading(comment, defaultLevel = 3) {
	let headingLevel = defaultLevel;
	const headingMatches = /^h(1|2|3|4|5|6)$/.exec(comment.kind || '');
	if (headingMatches) {
		headingLevel = parseInt(headingMatches[1]);
	} else if (comment.kind === 'heading') {
		headingLevel = 2;
	}
	return `${h(headingLevel)} ${comment.longname}\n`;
}

/**
 * Get a `:::caution` block if the passed tag is deprecated.
 * @param {string | undefined} tag
 */
function getDeprecatedAside(tag) {
	if (!tag) return undefined;
	return [
		'',
		':::caution[Deprecated]',
		typeof tag === 'string' ? tag : 'This option is deprecated.',
		':::',
		'',
	].join('\n');
}

/**
 * Get block of type, CLI command, default value, and version added in for the current comment.
 * @param {{ tags: { title: string; text: string }[]; kind: string; type?: { names: string [] }; defaultvalue?: string; version?: string }} comment
 */
function getCommentProperties(comment) {
	const cliFlag = comment.tags.find((f) => f.title === 'cli');
	const typerawFlag = comment.tags.find((f) => f.title === 'typeraw');

	if (comment.kind !== 'heading' && !comment.type && !typerawFlag) {
		throw new Error(`Missing @docs JSDoc tag: @type or @typeraw`);
	}
	const typesFormatted = (
		typerawFlag
			? typerawFlag.text.replace(/\{(.*)\}/, '$1')
			: // JSDoc names every inline object type `Object`, so a union of objects
				// would otherwise be displayed as `Object | Object`.
				comment.type && [...new Set(comment.type.names)].join(' | ')
	)
		// JSDoc represents types like objects and arrays using an old Closure-style notation,
		// e.g. `Array.<string>` or `Record.<string, string>`. This `replace()` removes the `.` to match
		// the notation used for TypeScript-style generics.
		?.replaceAll('.<', '<');

	const properties = [
		typesFormatted ? `**Type:** \`${typesFormatted}\`` : undefined,
		cliFlag ? `**CLI:** \`${cliFlag.text}\`` : undefined,
		comment.defaultvalue ? `**Default:** ${comment.defaultvalue}` : undefined,
		comment.version ? `<Since v="${comment.version}" />` : undefined,
	]
		.filter((l) => l !== undefined)
		.join('<br />\n');

	return properties.length ? ['<p>', '', properties, '</p>', ''].join('\n') : undefined;
}

run();
