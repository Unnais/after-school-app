const { createApp } = Vue; // Take the createApp function out of the global Vue object

createApp({ // Create a Vue app
  data() { // data() holds the values the page can display
    return {
      title: 'After School Classes', // The page heading
      lessons: [], // Starts empty; filled in after the fetch finishes
      apiUrl: 'https://m01102301-after-school.onrender.com', // Our Render server address
      sortBy: 'topic', // Which attribute to sort by (topic = subject)
      sortOrder: 'asc', // Sort direction: 'asc' (ascending) or 'desc' (descending)
      cart: [] // Lessons the user has added to the cart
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
    }
  },
  methods: { // Functions the page can call, for example from a button click
    addToCart(lesson) { // Runs when "Add to Cart" is clicked; lesson is that card's lesson
      if (lesson.space > 0) { // Only act if there is a space left
        lesson.space--; // Reduce the remaining spaces by one
        this.cart.push(lesson); // Put the lesson in the cart (one entry per space)
      }
    }
  },
  created() { // Vue runs this once, when the app starts
    fetch(this.apiUrl + '/lessons') // Ask the server for all lessons (GET is the default method)
      .then(response => response.json()) // Turn the raw response into a JavaScript array
      .then(data => { this.lessons = data; }) // Store the array so the page updates
      .catch(err => console.error('Could not load lessons:', err)); // Log any problem
  }
}).mount('#app'); // Attach the app to the div with id="app"