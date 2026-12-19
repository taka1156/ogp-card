const urls = [
	"https://hono-ja.pages.dev/",
	"https://vitejs.dev/",
	"https://www.youtube.com/watch?v=bfQvsLIPElI",
	"https://blog.taka1156.site/tag/go/",
	"https://zenn.dev/taka1156",
	"https://zenn.dev",
];

const sizes = [
	{ id: "pc", label: "PC", width: 1024 },
	{ id: "tablet", label: "Tablet", width: 768 },
	{ id: "sp", label: "SP", width: 375 },
];

// JSX escapes text, so keep quotes, ">" and "&" out of this CSS.
const styles = `
	main { max-width: 1024px; margin: 40px auto; }
	fieldset { display: flex; flex-wrap: wrap; gap: 16px; margin: 0 0 24px; }
	.parent {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 10px;
		max-width: 100%;
		margin: 0 auto;
		outline: 1px dashed #999;
	}
	${sizes.map(({ id, width }) => `main:has(#size-${id}:checked) .parent { width: ${width}px; }`).join("\n\t")}
`;

export const SampleOGP = () => {
	return (
		<html lang="ja">
			<head>
				<meta charset="UTF-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1.0" />
				<script type="module" src="./lib/ogp-card.es.js"></script>
				<title>OGP Card Demo</title>
				<style>{styles}</style>
			</head>

			<body>
				<main>
					<h1>OGP Card</h1>

					<fieldset>
						<legend>親要素の幅</legend>
						{sizes.map(({ id, label, width }) => (
							<label key={id}>
								<input type="radio" name="size" id={`size-${id}`} checked={id === "pc"} />
								{label} ({width}px)
							</label>
						))}
					</fieldset>

					<div class="parent">
						{urls.map((url) => (
							<ogp-card key={url} backend-url="/api/ogp" url={url} />
						))}
					</div>
				</main>
			</body>
		</html>
	);
};
