document.addEventListener("DOMContentLoaded", () => {
    const searchBtn = document.getElementById("searchBtn");
    const resetBtn = document.getElementById("resetBtn");
    const searchInput = document.getElementById("searchInput");
    const resultsContainer = document.getElementById("searchResults");
  
    searchBtn.addEventListener("click", () => {
      const query = searchInput.value.toLowerCase().trim();
      resultsContainer.innerHTML = "";
  
      fetch("travel_recommendation_api.json")
        .then(response => {
          if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
          }
          return response.json();
        })
        .then(data => {
          let matches = [];
  
          if (["beach", "beaches"].some(k => query.includes(k))) {
            matches = data.beaches;
          } else if (["temple", "temples"].some(k => query.includes(k))) {
            matches = data.temples;
          } else {
          
            // Match countries and cities
            const countryMatches = data.countries.filter(country =>
              country.name.toLowerCase().includes(query)
            );
            const cityMatches = data.countries.flatMap(country =>
              country.cities.filter(city =>
                city.name.toLowerCase().includes(query)
              )
            );
            matches = [...countryMatches.flatMap(c => c.cities), ...cityMatches];
          }
  
          if (matches.length > 0) {
            matches.slice(0, 5).forEach(dest => {
              resultsContainer.innerHTML += `
                <div class="destination">
                  <h3>${dest.name}</h3>
                  <img src="${dest.imageUrl}" alt="${dest.name}" width="300">
                  <p>${dest.description}</p>
                </div>
              `;
            });
          } else {
            resultsContainer.innerHTML = "<p>No destinations found.</p>";
          }
        })
        .catch(error => {
          console.error("Error fetching data:", error);
          resultsContainer.innerHTML = "<p>Unable to load recommendations.</p>";
        });
    });
  
    resetBtn.addEventListener("click", () => {
      searchInput.value = "";
      resultsContainer.innerHTML = "";
    });
  });