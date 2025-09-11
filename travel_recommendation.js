console.log("JS file loaded");

document.addEventListener("DOMContentLoaded", () => {
  const GEOAPIFY_KEY = "990ec43e71ab4329b20888819e27883f";

  const searchBtn = document.getElementById("searchBtn");
  const resetBtn = document.getElementById("resetBtn");
  const searchInput = document.getElementById("searchInput");
  const resultsContainer = document.getElementById("searchResults");

  searchBtn.addEventListener("click", () => {
    const query = searchInput.value.toLowerCase().trim();
    console.log("Search button clicked. Query:", query);
    resultsContainer.innerHTML = "";

    const geocodeUrl = `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(query)}&apiKey=${GEOAPIFY_KEY}`;

    fetch(geocodeUrl)
      .then(res => res.json())
      .then(geoData => {
        console.log("Geocode response:", geoData);
        if (!geoData.features.length) {
          resultsContainer.innerHTML = "<p>No location found.</p>";
          return;
        }

        const [lon, lat] = geoData.features[0].geometry.coordinates;
        console.log("Coordinates:", { lat, lon });

        const placesUrl = `https://api.geoapify.com/v2/places?categories=tourism.attraction&filter=circle:${lon},${lat},10000&limit=5&apiKey=${GEOAPIFY_KEY}`;
        console.log("Places API URL:", placesUrl);

        return fetch(placesUrl);
      })
      .then(response => {
        if (!response || !response.ok) {
          throw new Error("Places API error");
        }
        return response.json();
      })
      .then(data => {
        console.log("Places response:", data);

        const matches = data.features.map(place => {
          const name = place.properties.name?.trim() || "Travel Destination";
          const description = place.properties.address_line1 || "No description available";

          // Use Picsum Photos with seed for consistent image per destination
          const imageSeed = encodeURIComponent(name);
          const imageUrl = `https://picsum.photos/seed/${imageSeed}/300/200`;

          return { name, imageUrl, description };
        });

        if (matches.length > 0) {
          matches.forEach(dest => {
            resultsContainer.innerHTML += `
              <div class="destination">
                <img src="${dest.imageUrl}" alt="${dest.name}" width="300" height="200"
                     onerror="this.onerror=null;this.src='https://placehold.co/300x200?text=No+Image';" />
                <h3>${dest.name}</h3>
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