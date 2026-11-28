const { createApp } = Vue; // Take the createApp function out of the global Vue object

createApp({ // Create a Vue app
  data() { // data() holds the values the page can display
    return {
      title: 'After School Classes', // The page heading
      lessons: [], // Starts empty; filled in after the fetch finishes
      apiUrl: 'https://m01102301-after-school.onrender.com', // Our Render server address
      sortBy: 'topic', // Which attribute to sort by (topic = subject)
      sortOrder: 'asc', // Sort direction: 'asc' (ascending) or 'desc' (descending)
      cart: [], // Lessons the user has added to the cart
      showCart: false // false = show the lessons page, true = show the cart page
    };
  },
  computed: { // Values Vue calculates from other data and keeps up to date
    sortedLessons() { // The lessons, sorted by the chosen attribute and direction
      const key = this.sortBy; // The attribute chosen in the dropdown
      const direction = this.sortOrder === 'asc' ? 1 : -1; // 1 keeps normal order, -1 reverses it
      return [...this.lessons].sort((a, b) => { // Copy the array first, so the original isn't changed
        if (typeof a[key] === 'string') { // Text values (subject, location)
          return a[key].localeCompare(b[key]) * direction; // Compare alphabetically
        }
        return (a[key] - b[key]) * direction; // Number values (price, space)
      });
    },
    cartTotal() { // Total price of everything in the cart
      return this.cart.reduce((sum, item) => sum + item.price, 0); // Add up each item's price
    }
  },
  methods: { // Functions the page can call, for example from a button click
    addToCart(lesson) { // Runs when "Add to Cart" is clicked; lesson is that card's lesson
      if (lesson.space > 0) { // Only act if there is a space left
        lesson.space--; // Reduce the remaining spaces by one
        this.cart.push(lesson); // Put the lesson in the cart (one entry per space)
      }
    },
    removeFromCart(index) { // Runs when "Remove" is clicked; index is the item's position in the cart
      const lesson = this.cart[index]; // Find the lesson being removed
      lesson.space++; // Give the space back, so the lessons page shows it again
      this.cart.splice(index, 1); // Delete that one entry from the cart
      if (this.cart.length === 0) { this.showCart = false; } // If the cart is now empty, go back to the lessons page
    },
    toggleCart() { // Runs when the cart button is clicked
      this.showCart = !this.showCart; // Flip between the lessons page and the cart page
    }
  },
  created() { // Vue runs this once, when the app starts
    fetch(this.apiUrl + '/lessons') // Ask the server for all lessons (GET is the default method)
      .then(response => response.json()) // Turn the raw response into a JavaScript array
      .then(data => { this.lessons = data; }) // Store the array so the page updates
      .catch(err => console.error('Could not load lessons:', err)); // Log any problem
  }
}).mount('#app'); // Attach the app to the div with id="app"