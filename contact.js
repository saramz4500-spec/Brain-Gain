// import Firebase database config
import { db } from "./firebase-config.js";

// import Firestore functions
import {
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.12.1/firebase-firestore.js";

// get contact form from HTML
const form = document.getElementById("contactForm");

// listen when the user submits the form
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  // collect form data
  const data = {
    firstName: document.getElementById("firstName").value.trim(),
    lastName: document.getElementById("lastName").value.trim(),
    gender: document.getElementById("gender").value,
    phone: document.getElementById("mobile").value.trim(),
    birthDate: document.getElementById("dateOfBirth").value,
    email: document.getElementById("email").value.trim(),
    language: document.getElementById("language").value,
    suggestion: document.getElementById("message").value.trim(),
    createdAt: serverTimestamp()
  };

  // print data in console for testing
  console.log(data);

  try {
    // save form data in Firestore
    await addDoc(collection(db, "contactSuggestions"), data);

    // show success message
    alert("تم الإرسال بنجاح ✅");

    // clear form inputs
    form.reset();
  } catch (error) {
    // show error in console
    console.error("Firestore error:", error);

    // show error message
    alert("حدث خطأ أثناء الإرسال ❌");
  }
});