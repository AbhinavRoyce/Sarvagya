document.getElementById("uploadButton").onclick = async function(e) {
    const input = document.getElementById("imageInput");
    if (input.files.length === 0) return alert("Please select an image.");

    const formData = new FormData();
    formData.append("file", input.files[0]);

    fetch("http://localhost:5500/predict", {
        method: "POST",
        body: formData,
    })
    .then(response => response.json())
    .then(data => {
        alert(`Prediction: ${data.prediction}`);
        // or display in page
        document.getElementById("chatBox").innerText = "Prediction: " + data.prediction;
    })
    .catch(err => alert("Error: " + err));
};

document.getElementById("chatForm").onsubmit = function(event) {
    event.preventDefault();
    const userInput = document.getElementById("userInput").value;
    document.getElementById("chatBox").innerText += "\nUser: " + userInput;
    document.getElementById("userInput").value = "";
};

document.getElementById("sendButton").onclick = function() {
    document.getElementById("chatForm").onsubmit(event);
    document.getElementById("loading").style.display = "block";
    setTimeout(function() {
        document.getElementById("loading").style.display = "none";
        document.getElementById("output_container").style.display = "block";
        document.getElementById("output").innerText = "This is a simulated response.";
    }, 3000);
}

document.getElementById("clearButton").onclick = function() {
    document.getElementById("chatBox").innerText = "";
    document.getElementById("output_container").style.display = "none";
    document.getElementById("output").innerText = "";
}

document.getElementById("output_container").onclick = function() {
    const outputText = document.getElementById("output").innerText;
    navigator.clipboard.writeText(outputText).then(function() {
        alert("Output copied to clipboard!");
    }, function(err) {
        alert("Could not copy text: ", err);
    });
}

// Get all the necessary elements from the DOM
const form = document.querySelector('form');
const submitButton = document.querySelector('button[type="submit"]');
const loadingContainer = document.getElementById('loading');
const outputContainer = document.getElementById('output-container');

// Add a submit event listener to the form
form.addEventListener('submit', function(event) {
  event.preventDefault();

  loadingContainer.style.display = 'block';
  outputContainer.style.display = 'none';

  // Simulate a delay (e.g., for an API call)
  setTimeout(function() {
    // Once the "data" is ready, hide the loading container
    // and show the output container with the results
    loadingContainer.style.display = 'none';
    outputContainer.style.display = 'block';
    
    outputContainer.innerHTML = '<h2>Output</h2><p>Your results are here!</p>';
  }, 3000); // 3000 milliseconds (3 seconds) delay
});

// Add a click event listener to the submit button
submitButton.addEventListener('click', function(event) {
  // Prevent the default form submission behavior
  event.preventDefault();

  // Trigger the form submission
  form.dispatchEvent(new Event('submit'));
});