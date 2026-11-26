const { createApp } = Vue; // Take the createApp function out of the global Vue object

createApp({ // Create a Vue app
  data() { // data() holds the values the page can display
    return { title: 'After School Classes' }; // One value called title
  }
}).mount('#app'); // Attach the app to the div with id="app"