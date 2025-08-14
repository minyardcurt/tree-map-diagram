const DATA_URL = 'https://cdn.freecodecamp.org/testable-projects-fcc/data/tree_map/video-game-sales-data.json';
const svgWidth = 960;
const svgHeight = 570;

const colorScale = d3.scaleOrdinal(d3.schemeCategory10);

const tooltip = d3.select("#tooltip");
const svg = d3.select("#treemap");

d3.json(DATA_URL).then(data => {
  const root = d3.hierarchy(data)
    .sum(d => d.value)
    .sort((a, b) => b.value - a.value);

  d3.treemap()
    .size([svgWidth, svgHeight])
    .paddingInner(1)
    (root);

  const categories = [...new Set(root.leaves().map(d => d.data.category))];

  const categoryColor = d3.scaleOrdinal()
    .domain(categories)
    .range(d3.schemeCategory10);

  const tiles = svg.selectAll("g")
    .data(root.leaves())
    .enter()
    .append("g")
    .attr("transform", d => `translate(${d.x0},${d.y0})`);

  tiles.append("rect")
    .attr("class", "tile")
    .attr("data-name", d => d.data.name)
    .attr("data-category", d => d.data.category)
    .attr("data-value", d => d.data.value)
    .attr("width", d => d.x1 - d.x0)
    .attr("height", d => d.y1 - d.y0)
    .attr("fill", d => categoryColor(d.data.category))
    .on("mousemove", (event, d) => {
      tooltip.style("display", "block")
        .style("left", event.pageX + 15 + "px")
        .style("top", event.pageY - 30 + "px")
        .attr("data-value", d.data.value)
        .html(`
          Name: ${d.data.name}<br>
          Category: ${d.data.category}<br>
          Value: ${d.data.value}
        `);
    })
    .on("mouseout", () => tooltip.style("display", "none"));

  tiles.append("text")
    .selectAll("tspan")
    .data(d => d.data.name.split(/(?=[A-Z][^A-Z])/g)) 
    .enter()
    .append("tspan")
    .attr("x", 4)
    .attr("y", (d, i) => 13 + i * 10)
    .text(d => d)
    .attr("font-size", "10px")
    .attr("fill", "black");

  const legend = d3.select("#legend");

  categories.forEach(cat => {
    const container = legend.append("div").style("margin", "5px");

    container.append("div")
      .attr("class", "legend-item")
      .style("background-color", categoryColor(cat));

    container.append("span").text(` ${cat}`);
  });
  // Create SVG for legend
const legendSvg = d3.select("#legend")
  .append("svg")
  .attr("id", "legend")
  .attr("width", 600)
  .attr("height", 60);

const legendRectSize = 20;
const legendSpacing = 10;
const legendXOffset = 10;

const legendItems = legendSvg.selectAll(".legend-item")
  .data(categories)
  .enter()
  .append("g")
  .attr("transform", (d, i) => {
    const x = i * (legendRectSize + 80);
    return `translate(${x + legendXOffset}, 10)`;
  });

legendItems.append("rect")
  .attr("class", "legend-item")
  .attr("width", legendRectSize)
  .attr("height", legendRectSize)
  .attr("fill", d => categoryColor(d));

legendItems.append("text")
  .attr("x", legendRectSize + 5)
  .attr("y", 15)
  .text(d => d)
  .attr("fill", "black")
  .attr("font-size", "12px");
});