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
      showCart: false, // false = lessons page, true = cart page
      name: '', // Name typed into the checkout form
      phone: '', // Phone typed into the checkout form
      orderMessage: '', // Confirmation message shown after checkout
      searchText: '', // Text typed into the search box
      matchIds: null, // Ids of lessons the back-end search matched (null = no search, show all)
      teachers: [], // NEW: the list of teachers, used to fill the dropdown
      teacherId: '', // NEW: the teacher chosen in the dropdown ('' = all teachers)
      teacherLessonIds: null // NEW: ids of the chosen teacher's lessons (null = no teacher filter, show all)
    };
  },
  computed: { // Values Vue calculates from other data and keeps up to date
    sortedLessons() { // The lessons to show: filtered by search and teacher, then sorted
      const base = this.lessons.filter(l => // Keep a lesson only if it passes both filters below
        (!this.matchIds || this.matchIds.includes(l._id)) && // Passes the search filter (or there is no search)
        (!this.teacherLessonIds || this.teacherLessonIds.includes(l._id)) // NEW: passes the teacher filter (or no teacher chosen)
      ); // End of filter
      const key = this.sortBy; // The attribute chosen in the dropdown
      const direction = this.sortOrder === 'asc' ? 1 : -1; // 1 keeps normal order, -1 reverses it
      return [...base].sort((a, b) => { // Copy the array first, so the original isn't changed
        if (typeof a[key] === 'string') { // Text values (subject, location)
          return a[key].localeCompare(b[key]) * direction; // Compare alphabetically
        }
        return (a[key] - b[key]) * direction; // Number values (price, space)
      });
    },
    cartTotal() { // Total price of everything in the cart
      return this.cart.reduce((sum, item) => sum + item.price, 0); // Add up each item's price
    },
    nameValid() { // True only if the name is letters (and spaces) only
      return /^[A-Za-z ]+$/.test(this.name.trim()); // Regex: one or more letters or spaces, nothing else
    },
    phoneValid() { // True only if the phone is digits only
      return /^[0-9]+$/.test(this.phone.trim()); // Regex: one or more digits, nothing else
    },
    canCheckout() { // The checkout button is enabled only when both fields are valid
      return this.nameValid && this.phoneValid && this.cart.length > 0; // All three must be true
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
      this.orderMessage = ''; // Clear any old confirmation message
    },
    searchLessons() { // Runs every time the search box text changes
      const text = this.searchText.trim(); // The text typed right now, without extra spaces
      if (!text) { this.matchIds = null; return; } // Empty box: clear the search and show all lessons
      fetch(this.apiUrl + '/search?q=' + encodeURIComponent(text)) // Ask the back-end to search; encodeURIComponent makes the text safe for a URL
        .then(response => response.json()) // Turn the response into a JavaScript array
        .then(data => {
          if (text !== this.searchText.trim()) { return; } // Ignore old responses: the box has changed since this request was sent
          this.matchIds = data.map(l => l._id); // Remember only the ids of the matching lessons
        })
        .catch(err => console.error('Search failed:', err)); // Log any problem
    },
    filterByTeacher() { // NEW: runs every time a teacher is picked in the dropdown
      const id = this.teacherId; // NEW: the teacher picked right now
      if (!id) { this.teacherLessonIds = null; return; } // NEW: "All teachers" chosen, so clear the teacher filter
      fetch(this.apiUrl + '/teachers/' + id + '/lessons') // NEW: ask the back-end for this teacher's lessons
        .then(response => response.json()) // NEW: turn the response into a JavaScript array
        .then(data => {
          if (id !== this.teacherId) { return; } // NEW: ignore old responses if the dropdown changed since this request was sent
          this.teacherLessonIds = data.map(l => l._id); // NEW: remember only the ids of this teacher's lessons
        })
        .catch(err => console.error('Teacher filter failed:', err)); // NEW: log any problem
    },
    async checkout() { // Runs when "Checkout" is clicked (async so we can wait for the server)
      const counts = {}; // Will hold how many spaces were bought per lesson id
      this.cart.forEach(item => { counts[item._id] = (counts[item._id] || 0) + 1; }); // Count each lesson in the cart
      const order = { // The order document we will save
        name: this.name.trim(), // Customer name
        phone: this.phone.trim(), // Customer phone
        lessonIDs: Object.keys(counts), // The distinct lesson ids ordered
        spaces: this.cart.length // Total number of spaces bought
      };
      try {
        await fetch(this.apiUrl + '/orders', { // POST the order to the server
          method: 'POST', // Use the POST method
          headers: { 'Content-Type': 'application/json' }, // Tell the server we are sending JSON
          body: JSON.stringify(order) // Turn the order object into JSON text
        });
        for (const id of Object.keys(counts)) { // Go through each ordered lesson
          const lesson = this.lessons.find(l => l._id === id); // Find it in our lessons list
          await fetch(this.apiUrl + '/lessons/' + id, { // PUT the new space value to the server
            method: 'PUT', // Use the PUT method
            headers: { 'Content-Type': 'application/json' }, // Sending JSON
            body: JSON.stringify({ space: lesson.space }) // Set space to the current remaining number
          });
        }
        this.orderMessage = 'Order submitted! Thank you, ' + order.name + '.'; // Confirmation message
        this.showCart = false; // Go back to the lessons page so the confirmation message is visible
        this.cart = []; // Empty the cart
        this.name = ''; // Clear the form
        this.phone = ''; // Clear the form
      } catch (err) {
        this.orderMessage = 'Sorry, the order could not be saved. Please try again.'; // Show an error if something failed
        console.error(err); // Log the problem
      }
    }
  },
  created() { // Vue runs this once, when the app starts
    fetch(this.apiUrl + '/lessons') // Ask the server for all lessons (GET is the default method)
      .then(response => response.json()) // Turn the raw response into a JavaScript array
      .then(data => { this.lessons = data; }) // Store the array so the page updates
      .catch(err => console.error('Could not load lessons:', err)); // Log any problem
    fetch(this.apiUrl + '/teachers') // NEW: ask the server for all teachers
      .then(response => response.json()) // NEW: turn the response into a JavaScript array
      .then(data => { this.teachers = data; }) // NEW: store the teachers so the dropdown fills up
      .catch(err => console.error('Could not load teachers:', err)); // NEW: log any problem
  }
}).mount('#app'); // Attach the app to the div with id="app"