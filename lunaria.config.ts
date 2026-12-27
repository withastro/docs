import { defineConfig, html } from '@lunariajs/core';

export default defineConfig({
	repository: {
		name: 'withastro/docs',
	},
	sourceLocale: {
		label: 'English',
		lang: 'en',
		parameters: {
			tag: 'en',
		},
	},
	locales: [
		{
			label: 'العربية',
			lang: 'ar',
			parameters: {
				tag: 'ar',
			},
		},
		{
			label: 'Deutsch',
			lang: 'de',
			parameters: {
				tag: 'de',
			},
		},
		{
			label: 'Español',
			lang: 'es',
			parameters: {
				tag: 'es',
			},
		},
		{
			label: 'Français',
			lang: 'fr',
			parameters: {
				tag: 'fr',
			},
		},
		{
			label: 'हिन्दी',
			lang: 'hi',
			parameters: {
				tag: 'hi',
			},
		},
		{
			label: 'Italiano',
			lang: 'it',
			parameters: {
				tag: 'it',
			},
		},
		{
			label: '日本語',
			lang: 'ja',
			parameters: {
				tag: 'ja',
			},
		},
		{
			label: '한국어',
			lang: 'ko',
			parameters: {
				tag: 'ko',
			},
		},
		{
			label: 'Polski',
			lang: 'pl',
			parameters: {
				tag: 'pl',
			},
		},
		{
			label: 'Português do Brasil',
			lang: 'pt-br',
			parameters: {
				tag: 'pt-BR',
			},
		},
		{
			label: 'Русский',
			lang: 'ru',
			parameters: {
				tag: 'ru',
			},
		},
		{
			label: '简体中文',
			lang: 'zh-cn',
			parameters: {
				tag: 'zh-CN',
			},
		},
		{
			label: '正體中文',
			lang: 'zh-tw',
			parameters: {
				tag: 'zh-TW',
			},
		},
	],
	files: [
		{
			include: ['src/content/i18n/en.yml'],
			pattern: 'src/content/i18n/@tag.yml',
			type: 'dictionary',
		},
		{
			include: ['src/content/nav/en.ts'],
			pattern: 'src/content/nav/@tag.ts',
			type: 'dictionary',
		},
		{
			include: ['src/content/docs/en/**/*.(md|mdx)'],
			pattern: 'src/content/docs/@lang/@path',
			type: 'universal',
		},
	],
	tracking: {
		localizableProperty: 'i18nReady',
		ignoredKeywords: ['typo', 'en-only', 'broken link', 'i18nReady', 'i18nIgnore'],
	},
	dashboard: {
		title: 'Astro Docs',
		description:
			'Localization progress tracker for the Astro Docs site. See how much has been localized in your language and get involved!',
		site: 'https://i18n.docs.astro.build/',
		basesToHide: ['src/content/docs/en/', 'src/content/docs/', 'src/content/'],
		customCss: ['./scripts/lunaria/styles.css'],
		logo: {
			light: 'https://docs.astro.build/assets/full-logo-dark.png',
			dark: 'https://docs.astro.build/assets/full-logo-light.png',
			alt: 'Astro Docs',
			replacesTitle: true,
		},
		favicon: ['https://docs.astro.build/favicon.ico', 'https://docs.astro.build/favicon.svg'],
		slots: {
			head: () => html`<meta property="last-build" content="${new Date().toString()}" />`,
		},
		overrides: {
			pageTitle: ({ page, defaultContent }) =>
				page.type === 'overview'
					? html`
							<div class="ln-stack">
								<h1 class="ln-h1">Astro Docs Localization Status</h1>
								<p class="ln-lead">
									If you're interested in helping us localize
									<a href="https://docs.astro.build/">docs.astro.build</a> into one of the languages
									listed below, you've come to the right place! This auto-updating page always lists
									all the content that could use your help right now.
								</p>
								<p class="ln-lead">
									Before starting, please read our
									<a href="https://contribute.docs.astro.build/guides/i18n/">i18n Guide</a>
									to learn about our localization process and how you can get involved.
								</p>
							</div>
						`
					: defaultContent,
		},
	},
});
