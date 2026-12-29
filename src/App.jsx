
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [gender, setGender] = useState("Men");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOption, setSortOption] = useState("default");
  const [occasion, setOccasion] = useState("College");
  const [photo, setPhoto] = useState(null);
  const [personImageFile, setPersonImageFile] = useState(null);
const [clothingImageFile, setClothingImageFile] = useState(null);
const [tryOnResult, setTryOnResult] = useState(null);
const [isTryingOn, setIsTryingOn] = useState(false);
const [tryOnError, setTryOnError] = useState("");
const [selectedGarment, setSelectedGarment] = useState(null);
const [userFeedback, setUserFeedback] = useState("");
const [userRating, setUserRating] = useState(0);
  const [clothingPhoto, setClothingPhoto] = useState(null);
  const [selectedColors, setSelectedColors] = useState({});
  const [selectedSizes, setSelectedSizes] = useState({});
  const [showCheckout, setShowCheckout] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [savedOutfits, setSavedOutfits] = useState(() => {
  const storedOutfits = localStorage.getItem("stylemate-saved-outfits");
  return storedOutfits ? JSON.parse(storedOutfits) : [];
});const [matchedSizes, setMatchedSizes] = useState({});
const [matchedColors, setMatchedColors] = useState({});
const [backendStatus, setBackendStatus] = useState("Checking...");
const [recommendations, setRecommendations] = useState([]);
const [shoppingBag, setShoppingBag] = useState(() => {
  const savedBag = localStorage.getItem("stylemate-shopping-bag");
  return savedBag ? JSON.parse(savedBag) : [];
});
useEffect(() => {
  localStorage.setItem(
    "stylemate-saved-outfits",
    JSON.stringify(savedOutfits)
  );
}, [savedOutfits]);
useEffect(() => {
  localStorage.setItem(
    "stylemate-shopping-bag",
    JSON.stringify(shoppingBag)
  );
}, [shoppingBag]);
useEffect(() => {
  fetch("https://stylemate-api-zd47.onrender.com/api/health")
    .then((response) => response.json())
    .then((data) => {
      setBackendStatus(data.message);
    })
    .catch(() => {
      setBackendStatus("Backend connection failed");
    });
}, []);
  const [preferredColor, setPreferredColor] = useState("Neutral");
const getRecommendations = async () => {
  try {
    const response = await fetch(
      "https://stylemate-api-zd47.onrender.com/api/recommendations",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          gender,
          occasion,
          preferredColor
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message);
    }

    setRecommendations(data.recommendations);
  } catch (error) {
    console.error("Recommendation error:", error);
    alert("Could not get recommendations. Please try again.");
  }
};
const handleClothingPhoto = (event) => {
  const file = event.target.files[0];

  if (file) {
    setClothingImageFile(file);
    setClothingPhoto(URL.createObjectURL(file));
  }
};
  const handlePhoto = (event) => {
  const file = event.target.files[0];

  if (file) {
    setPersonImageFile(file);
    setPhoto(URL.createObjectURL(file));
  }
};
const handleTryOn = async () => {
  if (!personImageFile || !clothingImageFile) {
    alert("Please upload both photos first!");
    return;
  }

  setIsTryingOn(true);
  setTryOnError("");
  setTryOnResult(null);

  try {
    const formData = new FormData();
    if (!personImageFile || !clothingImageFile) {
  throw new Error("Please upload both images.");
}

    formData.append("personImage", personImageFile);
    formData.append("clothingImage", clothingImageFile);

    const response = await fetch(
      "https://stylemate-api-zd47.onrender.com/api/try-on",
      {
        method: "POST",
        body: formData
      }
    );

    const data = await response.json();
console.log("TRY-ON BACKEND RESPONSE:", data);
    if (!response.ok || !data.success) {
      throw new Error(data.message || "Try-on failed");
    }

    setTryOnResult(data.imageUrl);

  } catch (error) {
    console.error("Try-on error:", error);
    setTryOnError(error.message);
  } finally {
    setIsTryingOn(false);
  }
};
const handleDressingRoomTryOn = async () => {
  if (!personImageFile) {
    setTryOnError("Please upload your full-body photo first.");
    return;
  }

  if (!selectedGarment) {
    setTryOnError("Please select a garment first.");
    return;
  }

  setIsTryingOn(true);
  setTryOnError("");
  setTryOnResult(null);

  try {
    const imageResponse = await fetch(
  `${import.meta.env.VITE_API_URL}/api/clothing-image?url=${encodeURIComponent(selectedGarment.image)}`
);

if (!imageResponse.ok) {
  throw new Error("Could not load selected clothing image.");
}

const imageBlob = await imageResponse.blob();

    if (!imageBlob.type.startsWith("image/")) {
  throw new Error(
    `Selected product did not return an image. Received: ${imageBlob.type || "unknown"}`
  );
}

const clothingFile = new File(
  [imageBlob],
  "selected-garment.jpg",
  { type: "image/jpeg" }
);

    const formData = new FormData();

    formData.append("personImage", personImageFile);
    formData.append("clothingImage", clothingFile);
    formData.append(
      "garmentDescription",
      selectedGarment.name
    );

    const response = await fetch(
      "https://stylemate-api-zd47.onrender.com/api/try-on",
      {
        method: "POST",
        body: formData
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Virtual try-on failed.");
    }

    setTryOnResult(data.imageUrl);

  } catch (error) {
    console.error("Dressing Room Error:", error);
    setTryOnError(error.message);
  } finally {
    setIsTryingOn(false);
  }
};
  const outfitIdeas = {
  Men: {
    College: {
      title: "Smart Casual Campus Look",
      items: ["White Shirt", "Blue Denim Jeans", "White Sneakers", "Casual Watch"],
      colors: ["#f5f2e9", "#526b8b", "#ffffff"],
      tip: "Keep it comfortable and stylish for everyday college life."
    },
    Office: {
      title: "Professional Office Look",
      items: ["Light Blue Shirt", "Black Trousers", "Formal Shoes", "Classic Watch"],
      colors: ["#a9c5d8", "#222222", "#6b4938"],
      tip: "Choose clean silhouettes and neutral colours."
    },
    Party: {
      title: "Modern Party Look",
      items: ["Black Shirt", "Slim Fit Jeans", "Chelsea Boots", "Minimal Watch"],
      colors: ["#222222", "#343b49", "#6b4938"],
      tip: "Dark shades create a sharp evening appearance."
    },
    Wedding: {
      title: "Elegant Wedding Look",
      items: ["Cream Kurta", "Beige Trousers", "Traditional Mojari", "Classic Watch"],
      colors: ["#f3e5c8", "#c5a77d", "#805c42"],
      tip: "Try warm neutral shades for an elegant celebration look."
    },
    Travel: {
      title: "Comfortable Travel Look",
      items: ["Cotton T-shirt", "Cargo Pants", "Sports Sneakers", "Backpack"],
      colors: ["#8b9b82", "#b5a58a", "#343b49"],
      tip: "Prioritise comfort, breathable fabrics and easy movement."
    },
    "Casual Outing": {
      title: "Weekend Casual Look",
      items: ["Polo T-shirt", "Blue Jeans", "Casual Sneakers", "Sunglasses"],
      colors: ["#d8c5a8", "#526b8b", "#222222"],
      tip: "A simple combination that works for a relaxed day out."
    }
  },

  Women: {
    College: {
      title: "Trendy Campus Look",
      items: ["Casual Top", "Straight Fit Jeans", "White Sneakers", "Tote Bag"],
      colors: ["#e4b7ad", "#526b8b", "#ffffff"],
      tip: "Combine comfort with a fresh everyday style."
    },
    Office: {
      title: "Elegant Professional Look",
      items: ["Formal Blouse", "Tailored Trousers", "Loafers", "Minimal Handbag"],
      colors: ["#e8d9c9", "#222222", "#9c7861"],
      tip: "Neutral colours create a polished professional appearance."
    },
    Party: {
      title: "Chic Party Look",
      items: ["Statement Dress", "Heels", "Clutch Bag", "Minimal Jewellery"],
      colors: ["#222222", "#bd805f", "#d9b8a5"],
      tip: "Choose one statement piece and keep accessories balanced."
    },
    Wedding: {
      title: "Festive Wedding Look",
      items: ["Elegant Ethnic Outfit", "Traditional Footwear", "Clutch", "Statement Earrings"],
      colors: ["#d9a6a6", "#d6b77c", "#8d5365"],
      tip: "Rich colours and coordinated accessories create a festive look."
    },
    Travel: {
      title: "Easy Travel Look",
      items: ["Comfortable Top", "Wide Leg Trousers", "Walking Sneakers", "Crossbody Bag"],
      colors: ["#d8c5a8", "#879b86", "#ffffff"],
      tip: "Choose lightweight fabrics and comfortable footwear."
    },
    "Casual Outing": {
      title: "Relaxed Weekend Look",
      items: ["Printed Top", "Straight Jeans", "Flats", "Shoulder Bag"],
      colors: ["#e6b7ad", "#526b8b", "#b99a7a"],
      tip: "Mix simple basics with a subtle statement accessory."
    }
  }
};

const currentOutfit = outfitIdeas[gender][occasion];
const productMatches = {
  "White Shirt": {
    price: 1299,
    category: "Shirt",
    emoji: "👔",
    image: "https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&w=800&q=80"
  },
  "Blue Denim Jeans": {
    price: 1499,
    category: "Jeans",
    emoji: "👖",
    image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600",
  },
  "White Sneakers": {
    price: 1999,
    category: "Footwear",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
    emoji: "👟"
  },
  "Casual Watch": {
    price: 999,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600",
    emoji: "⌚"
  },
  "Black Shirt": {
    price: 1399,
    category: "Shirt",
    emoji: "👔"
  },
  "Black Trousers": {
    price: 1599,
    category: "Trousers",
    emoji: "👖"
  },
  "Formal Shoes": {
    price: 2199,
    category: "Footwear",
    emoji: "👞"
  },
  "Light Blue Shirt": {
    price: 1299,
    category: "Shirt",
    emoji: "👔"
  }
};

const matchedProducts = currentOutfit.items.map((item) => ({
  name: item,
  ...(productMatches[item] || {
    price: 1499,
    category: "Fashion",
    emoji: "✨"
  })
}));

const outfitTotal = matchedProducts.reduce(
  (total, product) => total + product.price,
  0
);
const totalBagQuantity = shoppingBag.reduce(
  (total, item) => total + (item.quantity || 1),
  0
);
const bagTotal = shoppingBag.reduce(
  (total, product) =>
    total + product.price * (product.quantity || 1),
  0
);

const colourPalettes = {
  Neutral: ["#f5f2e9", "#c5a77d", "#8b8178"],
  Warm: ["#bd805f", "#c87941", "#e0b878"],
  Cool: ["#526b8b", "#849ebd", "#a9c5d8"],
  Pastel: ["#e8bfc4", "#c7d8c5", "#d9c9e8"],
  Dark: ["#222222", "#343b49", "#59434d"]
};

const recommendedColors = colourPalettes[preferredColor];
const matchingColorCount = currentOutfit.colors.filter(
  (color) => recommendedColors.includes(color)
).length;

const styleScore = Math.round(
  70 + (matchingColorCount / currentOutfit.colors.length) * 30
);
const savedOutfitDetails = savedOutfits.map((outfitName) => {
  const [savedGender, savedOccasion] = outfitName.split(" - ");

  return {
    name: outfitName,
    details: outfitIdeas[savedGender][savedOccasion]
  };
});
  return (
    <div className="app">
      <nav className="navbar">
        <h2 className="logo">Style<span>Mate</span></h2>
        <div className="nav-links">
          <a href="#explore">Explore</a>
          <a href="#tryon">Virtual Try-On</a>
          <a href="#recommendations">Recommendations</a>
        </div>
        <button className="profile-btn">My Style</button>
      </nav>

      <main>
        <section className="hero">
          <div className="hero-content">
            <p className="eyebrow">YOUR PERSONAL AI FASHION COMPANION</p>
            <h1>Discover a style<br />that feels like <span>you.</span></h1>
            <p className="hero-description">
              Explore outfits, discover your perfect colours and find
              looks for every occasion with your personal style assistant.
            </p>
            <a href="#tryon" className="primary-btn">Discover My Style →</a>
          </div>

          <div className="hero-visual">
            <div className="fashion-circle">✦</div>
            <div className="fashion-card">
              <span>YOUR STYLE</span>
              <h3>New look.<br />New confidence.</h3>
              <p>Made around you.</p>
            </div>
          </div>
        </section>

        <section className="section" id="explore">
          <div className="section-heading">
            <div>
              <p className="eyebrow">LET'S GET STARTED</p>
              <h2>Who are we styling today?</h2>
            </div>
          </div>

          <div className="gender-options">
            {["Men", "Women"].map((item) => (
              <button
                key={item}
                className={gender === item ? "gender active" : "gender"}
                onClick={() => setGender(item)}
              >
                {item === "Men" ? "👔" : "👗"} {item}
              </button>
            ))}
          </div>
        </section>

        <section className="try-section" id="tryon">
          <div className="try-content">
            <p className="eyebrow">YOUR VIRTUAL WARDROBE</p>
            <h2>Try before you buy.</h2>
            <p>
              Upload your photo to begin your personalised fashion
              experience. Virtual AI outfit rendering will be added
              in a later development stage.
            </p>

            <label className="upload-btn">
              ↑ Upload Your Photo
              <input type="file" accept="image/*" onChange={handlePhoto} />
            </label>
            <label className="upload-btn">
  👕 Upload Clothing Photo
  <input
    type="file"
    accept="image/*"
    onChange={handleClothingPhoto}
  />
  
</label>

          </div>
          <div className="upload-preview">
  {photo ? (
    <img
      src={photo}
      alt="Your uploaded photo"
    />
  ) : (
    <>
      <div className="upload-icon">📷</div>
      <p>Your photo preview appears here</p>
      <small>JPG or PNG</small>
    </>
  )}
</div>
          <div className="upload-preview">
  {clothingPhoto ? (
    <img
      src={clothingPhoto}
      alt="Uploaded clothing preview"
    />
  ) : (
    <>
      <div className="upload-icon">📷</div>
      <p>Your photo preview appears here</p>
      <small>JPG or PNG</small>
    </>
  )}
</div>
{/* AI Virtual Try-On Button */}

<button
  className="tryon-btn"
  onClick={handleTryOn}
  disabled={isTryingOn}
>
  {isTryingOn
    ? "Generating Your Outfit..."
    : "✨ Try This Outfit"}
</button>

{/* Error Message */}

{tryOnError && (
  <p className="error-message">
    {tryOnError}
  </p>
)}

{/* AI Generated Result */}

{tryOnResult && (
  <div className="tryon-result">
    <h2>Your AI Virtual Try-On Result</h2>

    <img
      src={tryOnResult}
      alt="AI generated outfit"
    />

    <a
      href={tryOnResult}
      target="_blank"
      rel="noreferrer"
      download="stylemate-result.png"
    >
      Download Your Look
    </a>
  </div>
)}
        </section>
        <section className="section dressing-room" id="dressing-room">
  <p className="eyebrow">YOUR PERSONAL FITTING STUDIO</p>
  <h2>My Virtual Dressing Room</h2>
  <p className="muted">
    Pin your photo, select clothes and discover your complete look.
  </p>

  <div className="dressing-layout">
    <div className="dressing-preview">
      <h3>My Pinned Photo</h3>

      {tryOnResult ? (
        <img src={tryOnResult} alt="Your virtual outfit" />
      ) : photo ? (
        <img src={photo} alt="Your pinned full body photo" />
      ) : (
        <div className="dressing-empty">
          <span>📸</span>
          <p>Upload your full-body photo first.</p>
        </div>
      )}

      <p className="pin-status">
        {photo ? "📌 Your photo is ready" : "No photo pinned"}
      </p>
    </div>

    <div className="dressing-selection">
      <h3>Selected Clothing</h3>

      {selectedGarment ? (
        <>
          <img
            src={selectedGarment.image}
            alt={selectedGarment.name}
          />
          <h4>{selectedGarment.name}</h4>
          <p>{selectedGarment.price}</p>
          <p>⭐ {selectedGarment.rating}/5</p>
        </>
      ) : (
        <p>Select a product from the collection below.</p>
      )}

      <button
        className="tryon-btn"
        onClick={handleDressingRoomTryOn}
        disabled={isTryingOn || !selectedGarment || !personImageFile}
      >
        {isTryingOn ? "Creating Your Look..." : "✨ Try This Look"}
      </button>

      {tryOnError && (
        <p className="error-message">{tryOnError}</p>
      )}
    </div>
  </div>

  <div className="dressing-feedback">
    <h3>How do you like your look?</h3>

    <div className="rating-options">
      {[1, 2, 3, 4, 5].map((rating) => (
        <button
          key={rating}
          className={userRating === rating ? "active" : ""}
          onClick={() => setUserRating(rating)}
        >
          {rating} ⭐
        </button>
      ))}
    </div>

    <select
      value={userFeedback}
      onChange={(event) => setUserFeedback(event.target.value)}
    >
      <option value="">Choose your feedback</option>
      <option value="Love this look">Love this look ❤️</option>
      <option value="Looks good">Looks good</option>
      <option value="Want to change clothes">Want to change clothes</option>
    </select>

    <p className="muted">
      Your rating: {userRating ? `${userRating}/5` : "Not rated yet"}
    </p>
  </div>
</section>
        <section className="section products-section" id="products">
  <p className="eyebrow">CURATED FOR YOUR WARDROBE</p>
  <h2>Find your next favourite look.</h2>
  <p style={{
  color: backendStatus.includes("running") ? "green" : "orange",
  fontSize: "14px",
  marginTop: "10px"
}}>
  Backend Status: {backendStatus}
</p>
  <p className="muted">Explore our fashion collection.</p>
  <button
  className="recommendation-btn"
  onClick={getRecommendations}
>
  ✨ Get AI Outfit Recommendations
</button>
{recommendations.length > 0 && (
  <div className="recommendation-results">
    <h3>✨ Your StyleMate Recommendations</h3>

    <div className="recommendation-list">
    {recommendations.map((item, index) => (
  <div className="recommendation-item" key={index}>
    <span className="recommendation-tag">✨ STYLEMATE PICK</span>

    <h4>{item.name}</h4>

    <p><strong>Category:</strong> {item.category}</p>
    <p><strong>Occasion:</strong> {item.occasion}</p>
    <p><strong>For:</strong> {item.gender}</p>
  </div>
))}  
    </div>
  </div>
)}
<div className="product-search">
  <span>⌕</span>
  <input 
    type="text"
    placeholder="Search shirts, jeans, shoes..."
    value={searchQuery}
    onChange={(event) => setSearchQuery(event.target.value)}
  />
  {searchQuery && (
    <button onClick={() => setSearchQuery("")}>
      Clear
    </button>
  )}
</div>
<div className="sort-container">
  <label htmlFor="product-sort">Sort products:</label>

  <select
    id="product-sort"
    value={sortOption}
    onChange={(event) => setSortOption(event.target.value)}
  >
    <option value="default">Recommended</option>
    <option value="low-high">Price: Low to High</option>
    <option value="high-low">Price: High to Low</option>
    <option value="rating">Customer Rating: High to Low</option>
  </select>
</div>
  <div className="product-grid">
    {[
      {
        name: "Classic White Shirt",
        category: "Men",
        type: "shirt",
        price: "₹1,299",
        rating: "4.5",
        score: "96",
        emoji: "👔",
        image: "https://images.unsplash.com/photo-1603252109303-2751441dd157?w=600",
        colors: ["#f5f2e9", "#222222", "#a5b9a8"]
      },
      {
        name: "Casual Denim Jacket",
        category: "Men",
        type: "shirt",
        price: "₹1,899",
        rating: "4.3",
        score: "92",
        emoji: "🧥",
       image:  "https://images.unsplash.com/photo-1543076447-215ad9ba6923?w=600",
        colors: ["#526b8b", "#222222", "#b8a18b"]
      },
      {
  name: "Classic Blue Jeans",
  type: "bottomwear",
  category: "Men",
  price: "₹1,499",
  rating: "4.5",
  score: "95",
  emoji: "👖",
  image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600",
  colors: ["#263b5a", "#222222", "#8b8b8b"]
},
      {
        name: "Elegant Summer Dress",
        category: "Women",
        type: "dress",
        price: "₹1,599",
        rating: "4.6",
        score: "98",
        emoji: "👗",
       image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600",
        colors: ["#d9a6a6", "#e8d9b9", "#657b65"]
      },
      {
        name: "Everyday Sneakers",
        category: "Men",
        type: "shoes",
        price: "₹2,199",
        rating: "4.4",
        score: "94",
        emoji: "👟",
       image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
        colors: ["#f5f2e9", "#222222", "#b7b7b7"]
      }
    ]
      .filter((product) => product.category === gender)
.filter((product) =>
  product.name.toLowerCase().includes(searchQuery.toLowerCase())
)
.sort((a, b) => {
  if (sortOption === "low-high") {
    return Number(a.price.replace(/[^\d]/g, "")) -
      Number(b.price.replace(/[^\d]/g, ""));
  }

  if (sortOption === "high-low") {
    return Number(b.price.replace(/[^\d]/g, "")) -
      Number(a.price.replace(/[^\d]/g, ""));
  }

  if (sortOption === "rating") {
    return Number(b.rating) - Number(a.rating);
  }

  return 0;
})
      .map((product) => (
        <article className="product-card" key={product.name}>
          <div className="product-image">
            <img
  src={product.image}
  alt={product.name}
  className="product-photo"
/>
            <span className="demo-label">DEMO PRODUCT</span>
          </div>

          <div className="product-details">
            <h3>{product.name}</h3>
            <p className="product-price">{product.price}</p>
            <div className="product-size">
  <p>Select Size:</p>

  <div className="size-options">
    {(product.name.toLowerCase().includes("sneaker")
      ? ["6", "7", "8", "9", "10"]
      : ["XS", "S", "M", "L", "XL"]
    ).map((size) => (
      <button
        key={size}
        className={
          selectedSizes[product.name] === size
            ? "size-btn active"
            : "size-btn"
        }
        onClick={() =>
          setSelectedSizes((previous) => ({
            ...previous,
            [product.name]: size
          }))
        }
      >
        {size}
      </button>
    ))}
  </div>

  <p className="selected-size">
    Selected size: {selectedSizes[product.name] || "Not selected"}
  </p>
</div>
           <div className="product-colors">
  {product.colors.map((color) => (
    <button
      key={color}
      type="button"
      title={`Select ${color}`}
      aria-label={`Select colour ${color}`}
      className={
        selectedColors[product.name] === color ||
        (!selectedColors[product.name] && color === product.colors[0])
          ? "color-dot selected"
          : "color-dot"
      }
      style={{ backgroundColor: color }}
      onClick={() =>
        setSelectedColors((previous) => ({
          ...previous,
          [product.name]: color
        }))
      }
    />
  ))}
</div>

<p className="selected-color">
  Selected colour: {selectedColors[product.name] || product.colors[0]}
</p>
            

            <div className="product-scores">
              <span>★ Customer rating: {product.rating}/5</span>
              <span>✦ AI Style Score: {product.score}/100</span>
            </div>

            <button
  className="try-product-btn"
  onClick={() => {
    setSelectedGarment(product);
    document.getElementById("dressing-room")
      ?.scrollIntoView({ behavior: "smooth" });
  }}
>
  Try in Dressing Room
</button>
          </div>
        </article>
      ))}
  </div>
</section>
        <section className="section" id="recommendations">
          <div className="colour-preference">
  <p className="eyebrow">YOUR COLOUR PERSONALITY</p>
  <h3>Which colour family do you prefer?</h3>

  <div className="colour-options">
    {["Neutral", "Warm", "Cool", "Pastel", "Dark"].map((colour) => (
      <button
        key={colour}
        className={
          preferredColor === colour
            ? "colour-option active"
            : "colour-option"
        }
        onClick={() => setPreferredColor(colour)}
      >
        {colour}
      </button>
    ))}
  </div>

  <p className="colour-feedback">
    Your preferred colour family: <strong>{preferredColor}</strong>
  </p>
</div>
          <p className="eyebrow">PERSONALISED FOR YOU</p>
          <h2>Dress for the occasion.</h2>
          <p className="muted">Choose where you're heading today.</p>

          <select
            className="occasion-select"
            value={occasion}
            onChange={(event) => setOccasion(event.target.value)}
          >
            <option>College</option>
            <option>Office</option>
            <option>Party</option>
            <option>Wedding</option>
            <option>Travel</option>
            <option>Casual Outing</option>
          </select>

          <div className="recommendation-card">
  <div className="recommendation-icon">✦</div>

  <div className="outfit-info">
    <p className="eyebrow">YOUR STYLEMATE SUGGESTION</p>
    <h3>{currentOutfit.title}</h3>

    <h4>Complete Outfit</h4>
    <ul className="outfit-list">
      {currentOutfit.items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>

    <h4>Recommended Colour Palette</h4>
    <div className="outfit-colors">
      {recommendedColors.map((color) => (
  <span
    key={color}
    className="outfit-color-dot"
    style={{ backgroundColor: color }}
    title={color}
  />
))}
    </div>
    <p className="colour-feedback">
  Your outfit palette is personalised for your {preferredColor.toLowerCase()} colour preference.
</p>

    <p className="outfit-tip">{currentOutfit.tip}</p>
    <button
  className="save-outfit-btn"
  onClick={() => {
    const outfitName = `${gender} - ${occasion}`;

    setSavedOutfits((previous) =>
      previous.includes(outfitName)
        ? previous.filter((item) => item !== outfitName)
        : [...previous, outfitName]
    );
  }}
>
  {savedOutfits.includes(`${gender} - ${occasion}`)
    ? "♥ Saved to My Style"
    : "♡ Save This Outfit"}
</button>
  </div>
</div>
        </section>
        <section className="section matched-products-section" id="matched-products">
  <p className="eyebrow">SHOP YOUR RECOMMENDED LOOK</p>
  <h2>Complete Your Outfit</h2>
  <p className="muted">
    Products selected for your {occasion.toLowerCase()} look.
  </p>

  <div className="matched-products-grid">
    {matchedProducts.map((product) => (
      <div className="matched-product-card" key={product.name}>
        <div className="matched-product-image">
          {product.image ? (
  <img src={product.image} alt={product.name} />
) : (
  <span>{product.emoji}</span>
)}
        </div>

        <div className="matched-product-info">
          <p className="matched-category">{product.category}</p>
          <h3>{product.name}</h3>

          <p className="matched-price">
            ₹{product.price.toLocaleString("en-IN")}
          </p>
          <div className="product-rating">
  ⭐ Customer Rating: Not connected
</div>

<div className="ai-style-score">
  ✨ AI Style Score: Coming soon
</div>
        <div className="matched-size-options">
  <p>Select size:</p>

  {["S", "M", "L", "XL"].map((size) => (
    <button
      key={size}
      className={
        matchedSizes[product.name] === size
          ? "size-btn active"
          : "size-btn"
      }
      onClick={() =>
        setMatchedSizes((previous) => ({
          ...previous,
          [product.name]: size
        }))
      }
    >
      {size}
    </button>
  ))}
</div>
<div className="matched-color-options">
  <p>Select Colour:</p>

  {["Black", "White", "Blue", "Beige"].map((color) => (
    <button
      key={color}
      className={
        matchedColors[product.name] === color
          ? "matched-color-btn active"
          : "matched-color-btn"
      }
      onClick={() =>
        setMatchedColors((previous) => ({
          ...previous,
          [product.name]: color
        }))
      }
    >
      {color}
    </button>
  ))}
</div>
          <button
  className="matched-try-btn"
  onClick={() => {
  if (!matchedSizes[product.name]) {
    alert("Please select a size first!");
    return;
  }
  if (!matchedColors[product.name]) {
  alert("Please select a colour first!");
  return;
}
  setShoppingBag((previous) => [
  ...previous.filter((item) => item.name !== product.name),
  {
    ...product,
    selectedSize: matchedSizes[product.name],
    selectedColor: matchedColors[product.name]
  }
]);
}}
>
  {shoppingBag.some((item) => item.name === product.name)
    ? "✓ Added to Bag"
    : "＋ Add to Bag"}
</button>
        </div>
      </div>
    ))}
  </div>

  <div className="outfit-total">
    <h3>Estimated Outfit Total</h3>
    <h2>₹{outfitTotal.toLocaleString("en-IN")}</h2>
    <p>Illustrative demo prices, not live shopping prices.</p>
  </div>
</section>
<section className="section shopping-bag-section" id="shopping-bag">
  <p className="eyebrow">YOUR SHOPPING COLLECTION</p>
  <h2>My Shopping Bag 🛍️</h2>

  <p className="muted">
    {shoppingBag.length} product(s) selected
  </p>

  {shoppingBag.length === 0 ? (
    <div className="empty-saved">
      <h3>Your shopping bag is empty</h3>
      <p>Add products from your recommended outfit.</p>
    </div>
  ) : (
    <>
      <div className="bag-list">
        {shoppingBag.map((item) => (
          <div className="bag-item" key={item.name}>
            <span className="bag-emoji">{item.emoji}</span>
            <div className="bag-item-info">
              <h3>{item.name}</h3>
              <p>Selected Size: {item.selectedSize || "Not selected"}</p>
              <p>
  Selected Colour: {item.selectedColor || "Not selected"}
</p>
<p>Category: {item.category}</p>
              <p>Size: {item.selectedSize || "Not selected"}</p>
              <p>₹{item.price.toLocaleString("en-IN")}</p>
              <p className="item-subtotal">
  Subtotal: ₹{(
    item.price * (item.quantity || 1)
  ).toLocaleString("en-IN")}
</p>
              <div className="quantity-control">
  <button
    onClick={() =>
      setShoppingBag((previous) =>
        previous.map((product) =>
          product.name === item.name
            ? {
                ...product,
                quantity: Math.max(1, (product.quantity || 1) - 1)
              }
            : product
        )
      )
    }
  >
    −
  </button>

  <span>{item.quantity || 1}</span>

  <button
    onClick={() =>
      setShoppingBag((previous) =>
        previous.map((product) =>
          product.name === item.name
            ? {
                ...product,
                quantity: (product.quantity || 1) + 1
              }
            : product
        )
      )
    }
  >
    +
  </button>
</div>
            </div>

            <button
              className="remove-bag-btn"
              onClick={() =>
                setShoppingBag((previous) =>
                  previous.filter((product) => product.name !== item.name)
                )
              }
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="outfit-total order-summary">
  <p>ORDER SUMMARY</p>
  <button
  className="checkout-btn"
  disabled={shoppingBag.length === 0}
  onClick={() => setShowCheckout(true)}
>
  Proceed to Checkout →
</button>
{showCheckout && (
  <div className="checkout-panel">
    <p className="eyebrow">SECURE CHECKOUT PREVIEW</p>
    <h2>Delivery Details</h2>

    <form
      onSubmit={(event) => {
        event.preventDefault();
        setOrderConfirmed(true);
      }}
    >
      <input
        type="text"
        placeholder="Full Name"
        required
      />

      <input
        type="tel"
        placeholder="Mobile Number"
        pattern="[0-9]{10}"
        required
      />

      <textarea
        placeholder="Complete Delivery Address"
        required
      />

      <input
        type="text"
        placeholder="PIN Code"
        pattern="[0-9]{6}"
        required
      />

      <h3>
        Order Total: ₹{bagTotal.toLocaleString("en-IN")}
      </h3>

      <button type="submit" className="checkout-btn">
        Review Demo Order
      </button>
    </form>
    {orderConfirmed && (
  <div className="order-confirmation">
    <div className="confirmation-icon">✓</div>
    <h2>Order Reviewed Successfully!</h2>
    <p>Your StyleMate demo order is ready.</p>

    <h3>
      Estimated Total: ₹{bagTotal.toLocaleString("en-IN")}
    </h3>

    <p className="summary-note">
      No actual order or payment has been placed.
    </p>

    <button
      type="button"
      className="checkout-btn"
      onClick={() => {
        setOrderConfirmed(false);
        setShowCheckout(false);
      }}
    >
      Continue Shopping
    </button>
  </div>
)}
    <button
      className="cancel-checkout"
      onClick={() => setShowCheckout(false)}
    >
      Cancel
    </button>
  </div>
)}

  <div className="summary-row">
    <span>Total Products</span>
    <strong>{shoppingBag.length}</strong>
  </div>

  <div className="summary-row">
    <span>Total Quantity</span>
    <strong>{totalBagQuantity}</strong>
  </div>

  <div className="summary-row final-total">
    <span>Estimated Total</span>
    <strong>
      ₹{bagTotal.toLocaleString("en-IN")}
    </strong>
  </div>

  <p className="summary-note">
    Demo prices only. Shipping and taxes are not included.
  </p>
</div>
    </>
  )}
</section>
        <section className="section saved-section" id="saved-outfits">
  <p className="eyebrow">YOUR PERSONAL COLLECTION</p>
  <h2>My Saved Outfits ♥</h2>
  <p className="muted">Your favourite looks, all in one place.</p>

  {savedOutfitDetails.length === 0 ? (
    <div className="empty-saved">
      <span>♡</span>
      <h3>No saved outfits yet</h3>
      <p>Explore recommendations and save your favourite looks.</p>
    </div>
  ) : (
    <div className="saved-grid">
      {savedOutfitDetails.map((outfit) => (
        <div className="saved-card" key={outfit.name}>
          <h3>{outfit.details.title}</h3>
          <p>{outfit.name}</p>

          <ul>
            {outfit.details.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <button
            className="remove-outfit-btn"
            onClick={() =>
              setSavedOutfits((previous) =>
                previous.filter((item) => item !== outfit.name)
              )
            }
          >
            Remove Outfit
          </button>
        </div>
      ))}
    </div>
  )}
</section>
      </main>

      <footer>
        <h2 className="logo">Style<span>Mate</span></h2>
        <p>An independent fashion technology prototype.</p>
        <small>Not affiliated with or endorsed by Amazon.</small>
      </footer>
    </div>
  );
}

export default App;