/* BIZZON website settings.
   Change only this file for contact details, names, prices and colours. */
window.BIZZON = {
  whatsapp: "",      // country code + number, digits only. Example: "91XXXXXXXXXX"
  instagram: "",     // only the username, without @
  email: "",         // example: "hello@bizzon.in"
  sizes: ["S", "M", "L", "XL", "XXL"],

  // price: leave "" to hide it, or write "₹999"
  // at (not needed) = moves the big photo left or right, "50%" is the middle
  // shirt = button colour, bg = page colour, word = big BIZZON colour, ink = text colour
  // "shirts" are in the big top slider, "more" are in the coloured wall below it
  shirts: [
    { id: "navy",    name: "Midnight Navy", say: "navy blue",    price: "", shirt: "#26346b", bg: "#e9a11b", word: "#ffe2a0", ink: "#14110a" },
    { id: "rust",    name: "Rust",          say: "rust brown",   price: "", shirt: "#a8593a", bg: "#cfe0dc", word: "#f7fffd", ink: "#2a160d", at: "47%" },
    { id: "carbon", name: "Carbon Black", say: "black", price: "", shirt: "#1d1a18", bg: "#c93823", word: "#ff9d80", ink: "#fff5ee" },
    { id: "lilac", name: "Soft Lilac", say: "light lilac", price: "", shirt: "#d9d2e4", bg: "#2b1f4d", word: "#6f5bc0", ink: "#f0ebff" },
    { id: "mustard", name: "Mustard",       say: "mustard",      price: "", shirt: "#dc9d14", bg: "#17231d", word: "#3a5a48", ink: "#fff1cc" },
    { id: "white",   name: "Paper White",   say: "white",        price: "", shirt: "#edf4f8", bg: "#17324d", word: "#4c7fa9", ink: "#eef6fc" },
    { id: "retro", name: "Retro Stripe", say: "red and blue striped", price: "", shirt: "#6d3350", bg: "#e6d3c4", word: "#fff9f3", ink: "#2a0f17" },
    { id: "stripe",  name: "Blue Stripe",   say: "blue striped", price: "", shirt: "#7d97b1", bg: "#e2542f", word: "#ffc3a6", ink: "#1a0b05" },
    { id: "bstripe", name: "Black Stripe", say: "black striped", price: "", shirt: "#33353b", bg: "#9cc04a", word: "#e9f7bd", ink: "#141a08" },
    { id: "sky",     name: "Sky Blue",      say: "sky blue",     price: "", shirt: "#8fb0e2", bg: "#0f3f73", word: "#4a88c7", ink: "#eaf4ff" },
    { id: "pink",    name: "Rose Pink",     say: "light pink",   price: "", shirt: "#f0b6d1", bg: "#6d1a30", word: "#b84d6b", ink: "#ffe6ec" }
  ],
  more: [
    { id: "black", name: "Jet Black", say: "black", price: "", shirt: "#1c1c1c", bg: "#f0b93a", word: "#ffe7a8", ink: "#17120a" },
    { id: "plaid", name: "Smoke Check", say: "grey checked", price: "", shirt: "#6d6e74", bg: "#1f5a4b", word: "#4d927f", ink: "#effaf4" },
    { id: "linen", name: "White Linen", say: "white linen", price: "", shirt: "#f1f0ee", bg: "#b5402c", word: "#e98a73", ink: "#fff2ea" },
    { id: "rose", name: "Dusty Rose", say: "dusty pink", price: "", shirt: "#c58aa4", bg: "#3c1f33", word: "#7d4b6d", ink: "#ffeaf4" },
    { id: "fist", name: "Night Black", say: "black", price: "", shirt: "#17161d", bg: "#8fb7d6", word: "#d8ebf7", ink: "#0f1a24" },
    { id: "grid", name: "Grey Grid", say: "grey checked", price: "", shirt: "#8b9189", bg: "#d9693c", word: "#ffc7a8", ink: "#1c0c05" },
    { id: "road", name: "Ivory", say: "ivory", price: "", shirt: "#e9dfd0", bg: "#22406b", word: "#5580b8", ink: "#eef5ff" },
    { id: "smile", name: "Sand", say: "sand", price: "", shirt: "#d6bfae", bg: "#7a2f22", word: "#b86a58", ink: "#fff0e8" },
    { id: "coral", name: "Coral", say: "coral", price: "", shirt: "#ee5470", bg: "#bfe0d6", word: "#f3fffb", ink: "#10241f" }
  ],

  // full looks: name, photo in images/looks, which shirt it is, which part of the photo to keep in view
  places: [
    { name: "Office",  photo: "office",  shirt: "white", at: "44% 6%" },
    { name: "College", photo: "college", shirt: "pink",  at: "50% 62%" },
    { name: "Party",   photo: "party",   shirt: "black", at: "46% 14%" },
    { name: "Weekend", photo: "weekend", shirt: "navy",  at: "50% 10%" }
  ],

  // the two sliding photo rows (files in images/looks)
  // every young man is used only once on the page
  rows: [
    ["sun", "lean", "shades", "ink", "curly", "lounge"],
    ["slate", "white", "stone", "radio", "glass", "band"]
  ]
};
