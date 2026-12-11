module.exports = function(eleventyConfig) {
    eleventyConfig.addPassthroughCopy('images');
    eleventyConfig.addPassthroughCopy('styles');
    eleventyConfig.addPassthroughCopy('scripts');
    eleventyConfig.addPassthroughCopy('data');
}