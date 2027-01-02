/** Keeps the review figures in public/llms.txt, a plain file, in step with public/reviews.json. */
const fs = require("fs");
const path = require("path");

const publicDir = path.join(__dirname, "..", "public");
const { platforms } = JSON.parse(fs.readFileSync(path.join(publicDir, "reviews.json"), "utf8"));
const ratings = Object.values(platforms)
  .flatMap((platform) => platform.reviews)
  .map(({ rating }) => (rating.value / rating.scale) * 5);

const count = ratings.length;
const allFive = ratings.every((rating) => rating === 5);
const average = (ratings.reduce((sum, rating) => sum + rating, 0) / count).toFixed(allFive ? 1 : 2);

const file = path.join(publicDir, "llms.txt");
const before = fs.readFileSync(file, "utf8");
const after = before
  .replace(/[\d.]+ stars across \d+ verified reviews/, `${average} stars across ${count} verified reviews`)
  .replace(/\[\d+ Verified Reviews\]/, `[${count} Verified Reviews]`)
  .replace(/Full archive of verified (?:5\.0-star )?reviews/, `Full archive of verified ${allFive ? "5.0-star " : ""}reviews`);

if (after !== before) {
  fs.writeFileSync(file, after);
  console.log(`Updated llms.txt to ${count} reviews`);
}
