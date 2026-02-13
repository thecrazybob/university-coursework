// Define the URLs of the partial templates
const headerUrl = "partials/header.hbs";
const footerUrl = "partials/footer.hbs";

async function loadPartials() {
  // Retrieve the partial templates using fetch()
  const [headerResponse, footerResponse] = await Promise.all([
    fetch(headerUrl),
    fetch(footerUrl)
  ]);

  // Extract the partial templates from the responses
  const [headerTemplate, footerTemplate] = await Promise.all([
    headerResponse.text(),
    footerResponse.text()
  ]);

  // Register the partial templates with Handlebars
  Handlebars.registerPartial("header", headerTemplate);
  Handlebars.registerPartial("footer", footerTemplate);

  // Compile and render the templates
  const templateData = {
      siteName: "Pirate Party",
      year: new Date().getFullYear(),
  };
  const compiledHeader = Handlebars.compile("{{> header}}");
  const compiledFooter = Handlebars.compile("{{> footer}}");

  document.querySelector("header").innerHTML = compiledHeader(templateData);
  document.querySelector("footer").innerHTML = compiledFooter(templateData);
}

loadPartials();

// Use custom Alpine.js prefix for W3c compliance
document.addEventListener('alpine:init', () => Alpine.prefix('data-x-'));

// Define the Alpine.js store
document.addEventListener('alpine:init', () => {
    Alpine.store('cart', {
        cartOpen: false,
        cartItems: [],
        total: 0,
        addToCart(product) {
            this.cartItems.push(product);
            this.total += product.price;
            this.cartOpen = true;
        }
    })
})
