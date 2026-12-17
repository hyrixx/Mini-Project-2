// ---------------------------------------------------------------------
// Menu and Cart

const priceButton = document.querySelectorAll(".price-btn");
const searchInput = document.getElementById("search");
const menuSection = document.getElementById("menu");
const items = document.querySelectorAll(".item");
const details = document.getElementById("search-details");
const cartOpen = document.getElementById("cart");
const cartCount = cartOpen.firstElementChild;
const cartClose = document.getElementById("cart-close");
const cartList = document.getElementById("cart-list");
const cartEmpty = document.getElementById("cart-empty");
const cartTotal = document.getElementById("cart-total");
const cartClear = document.getElementById("cart-clear");
const cartPanel = document.getElementById('cart-panel');
const cartOverlay = document.getElementById('cart-overlay');
const cartRowTemplate = document.getElementById("cart-row-template");

// updated cart every time any function calls it
const getCart = () => JSON.parse(localStorage.getItem("cart")) || [];
const saveCart = (updatedCart) => localStorage.setItem("cart", JSON.stringify(updatedCart));

// Functions and Helpers

// "Added" message
function confirmation(button) {
    let price = button.parentElement.dataset.price
    button.textContent = "Added \u2713";
    button.classList.add("added");
    setTimeout(() => {
        button.textContent = `${price} EGP`;
        button.classList.remove("added");
    }, 900);
}

// add item to cart
function addItem(name, price) {
    let cart = getCart()
    const exists = cart.find(item => item.name === name);
    if (exists) {
        exists.count++
    }
    else {
        cart.push({name: name, price: price, count: 1});
    }
    showToast(`${name} Added!`)
    saveCart(cart);
    render();
}

// change the quantity of an item in cart
function changeQty(name, change) {
    let cart = getCart()
    const item = cart.find(item => item.name === name);
    item.count += change;
    if (item.count <= 0) {
        removeFromCart(name);
        return;
    }
    saveCart(cart);
    render();
}

// remove item from the cart
function removeFromCart (name) {
    let cart = getCart();
    let updatedCart = cart.filter(item => item.name !== name);
    saveCart(updatedCart)
    render();
}

// clears the whole cart
function clearCart() {
    let cart = getCart()
    cart.forEach(item => {
        removeFromCart(item.name);
    })
}

// open/close the cart panel
function panelToggle() {
    cartPanel.classList.toggle("open");
    cartOverlay.classList.toggle("open");
    document.body.classList.toggle("cart_open");
}

// Event Listerns

// handling the search operation in menu page
searchInput?.addEventListener('input', () => {
    const term = searchInput.value.toLowerCase();
    let match = 0;

    items.forEach(item => {
        const name = item.firstElementChild.dataset.name.toLowerCase()
        if (!name.includes(term)) {
            item.style.display = "none"
        } else {
            item.style.display = ""
            match++
        }
    })

    if (term === "") {
        details.textContent = "";
        details.style.color = "var(--subtext)";
    } else if (match === 0) {
        details.textContent = `No dishes match “${term}”. Try another word.`;
        details.style.color = "var(--orange)";
    } else {
        details.textContent = `Showing ${match} of ${items.length} items`;
        details.style.color = "var(--subtext)";
    }
})

// change the price to "Add to Cart" text when hovering
priceButton.forEach(btn => {
    const original_text = btn.textContent;
    
    btn.addEventListener("mouseenter", () => {
        if (btn.textContent !== "Added \u2713") btn.textContent = `Add to Cart`;
    })

    btn.addEventListener("mouseleave", () => {
        if (btn.textContent !== "Added \u2713") btn.textContent = original_text;
    })
})

// handling the click event on menu buttons through the parent
// - which is the menu section
menuSection?.addEventListener("click", (e) => {
    const button = e.target;
    if (!button.classList.contains("price-btn")) return;

    const card = button.closest('.card')
    const item_name = card.dataset.name;
    const price = Number(card.dataset.price)

    addItem(item_name, price);
    confirmation(button);
})

// handling the click event on the cart buttons through the parent
// - which is the list of items in cart
cartList?.addEventListener("click", (e) => {
    const button = e.target;
    if (!button.classList.contains("qty-btn") && !button.classList.contains("item-remove")) return;

    const item_name = button.closest('.item-row').dataset.name;
    const action = button.dataset.action;
    
    if (action === "plus") changeQty(item_name, 1);
    if (action === "minus") changeQty(item_name, -1);
    if (action === "remove") removeFromCart(item_name);
})

// handling clearing all the cart items through the clear cart button
cartClear.addEventListener("click", clearCart);

// handling the closing/opening of the cart panel
// through buttons, Escape key, or clicking outside the panel
cartOpen.addEventListener("click", panelToggle);
cartClose.addEventListener("click", panelToggle);
cartOverlay.addEventListener("click", panelToggle);
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (cartPanel?.classList.contains('open')) {
            panelToggle();
        }
    }
});

// ---------------------------------------------------------------------
// Reservation

const reserveForm = document.getElementById("reservation-form");
const reserveStatus = document.getElementById("form-status");
const bookingList = document.getElementById("booking-list");
const bookingEmpty = document.getElementById("booking-empty");
const fields = {
    name: document.getElementById("name"),
    email: document.getElementById("email"),
    phone: document.getElementById("phone"),
    guest: document.getElementById("guest"),
    date: document.getElementById("date"),
    time: document.getElementById("time"),
    occasion: document.getElementById("occasion"),
    seat: document.getElementById("seatO")
}

// updated bookings every time any function calls it
const getBookings = () => JSON.parse(localStorage.getItem("bookings")) || [];
const saveBookings = (updatedBookings) => localStorage.setItem("bookings", JSON.stringify(updatedBookings));

// Functions

// get the data the user entered in the form entries
function getFormData() {
    const data = new FormData(reserveForm);
    return {
        name: (data.get("name") || "").trim(),
        email: (data.get("email") || "").trim(),
        phone: (data.get("phone") || "").trim(),
        comment: (data.get("comment") || "").trim(),
        guest: (data.get("guest") || "").trim(),
        date: (data.get("date") || "").trim(),
        time: (data.get("time") || "").trim(),
        occasion: (data.get("occasion") || "").trim(),
        seat: (data.get("seat") || "").trim(),
    }
}

// get today's date
function todayDate() {
    const now = new Date();
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

// formatting the date in a particular format
// Thursday, Apr 20, 2006
function formatDate(originalFormat) {
    const date = new Date(originalFormat);
    return date.toLocaleDateString("en-US", {
        weekday: "long", day: "numeric", month: "short", year: "numeric"
    })
}

// validate every input before proceeding
function validateFormDate(data) {
    const errors = {};

    if (data.name === "") {
        errors.name = "Please enter your full name.";
    }

    const email_regex = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    if (data.email === "") {
        errors.email = "Please enter your email address.";
    } else if (!email_regex.test(data.email)) {
        errors.email = "Please enter a valid email address.";
    }

    const phone_regex = /^(\+2)?01[0125]\d{8}$/
    if (data.phone === "") {
        errors.phone = "Please enter your phone number.";
    } else if (!phone_regex.test(data.phone)) {
        errors.phone = "Please enter a valid phone number.";
    }

    const guests = Number(data.guest);
    if (data.guest === "") {
        errors.guest = "Please enter the number of guests.";
    } else if (!Number.isInteger(guests) || guests < 1 || guests > 8) {
        errors.guest = "Please enter a valid guest number between 1 and 8.";
    }

    const today = todayDate()
    if (data.date === "") {
        errors.date = "Please choose a date.";
    } else if (data.date < today) {
        errors.date = "Please choose today or a later date.";
    }

    if (data.time === "") {
        errors.time = "Please choose a time.";
    }

    if (data.occasion === "") {
        errors.occasion = "Please choose an occasion.";
    }

    if (data.seat === "") {
        errors.seat = "Please choose indoor or outdoor seating.";
    }

    if (data.comment.length > 200) {
        errors.comment = "Please keep comments within 200 characters.";
    }

    return errors;
}

// handling error messages
function radioHandle(field, value) {
    if (field.type === "radio") {
        const radioDiv = field.parentElement.parentElement
        radioDiv.querySelector(".error-msg").textContent = value;
        radioDiv.querySelectorAll('input').forEach(e => e.style.border = value == "" ? "0" : "1px solid var(--border-error)")
        return true;
    }
}

function showError(field, error) {
    if (radioHandle(field, error)) return;
    field.nextElementSibling.textContent = error;
    field.style.border = "1px solid var(--border-error)";
}

function clearError(field) {
    if (radioHandle(field, "")) return;
    field.nextElementSibling.textContent = "";
    field.style.border = "0";
}

function clearErrors() {
    Object.keys(fields).forEach(key => {
        clearError(fields[key])
    })
}

// status message that shows either error or success
// below the confirm reservation button
function setStatus(message, type) {
    reserveStatus.textContent = message;
    reserveStatus.classList.remove("success", "error");
    reserveStatus.classList.add(type);
}

// checking if there were any error from the validation process
function checkErrors(data) {
    const errors = validateFormDate(data);

    if (Object.keys(errors).length > 0) {
        Object.keys(errors).forEach(key => {
            showError(fields[key], errors[key]);
        })
        setStatus(`Please fix all the ${Object.keys(errors).length} highlighted fields.`, 'error');
        return true;
    }
    return false;
}

// checking if the same date and time are duplicated in another reservation
function checkDuplicate(data) {
    let bookings = getBookings();
    const duplicate = bookings.some(booking => {
    return booking.email.toLowerCase() === data.email.toLowerCase()
        && booking.date === data.date
        && booking.time === data.time;
    })
    if (duplicate) {
        setStatus("You already have a reservation for this exact day and time.", "error")
        return true;
    }
    return false;
}

// adding the reservation to the existing bookings
function addReservation(data) {
    let bookings = getBookings();

    const booking = {
        id: String(Date.now()),
        name: data.name,
        email: data.email,
        phone: data.phone,
        guest: Number(data.guest),
        date: data.date,
        time: data.time,
        occasion: fields.occasion.selectedOptions[0].textContent,
        seat: data.seat,
        comment: data.comment
    }

    bookings.push(booking);
    saveBookings(bookings);
    setStatus(`Thanks ${booking.name}!\nTable booked for ${formatDate(booking.date)} at ${booking.time}.`, "success");

    showToast("Reservation Saved!")
    reserveForm.reset();
    render();
}

// canceling the reservation
function cancelReservation(id) {
    let bookings = getBookings();
    let updatedBookings = bookings.filter(booking => booking.id !== id);
    showToast("Reservation Cancelled.")
    saveBookings(updatedBookings);
    render()
}

// resetting the errors when starting typing in any input
reserveForm?.addEventListener("input", (e) => {
    if (e.target.matches("input, select, textarea")) {
        clearError(e.target);
        setStatus("", null);
    }
});

// handling the reservation form
reserveForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    clearErrors();

    const data = getFormData();
    if (checkErrors(data) || checkDuplicate(data)) return;

    addReservation(data);
})

// handling the cancellation button
bookingList?.addEventListener("click", (e) => {
    const button = e.target;
    if (!button.classList.contains("cancel-btn")) return;
    
    const row = button.closest(".booking-row")
    const id = row.dataset.id
    cancelReservation(id)
})

// ---------------------------------------------------------------------
// Toast Function

function showToast(message) {
    let toastBox = document.getElementById("toast-box");
    if (!toastBox) {
        toastBox = document.createElement("div");
        toastBox.id = "toast-box";
        document.body.append(toastBox);
    }

    const toast = document.createElement("div");
    toast.className = "toast-msg";
    toast.textContent = message;
    toastBox.prepend(toast);

    setTimeout(() => {
        toast.remove();
    }, 2000);
}

// ---------------------------------------------------------------------
// Rendering

// rendering how many items are in the cart
// - which appears in the header
function renderCartCount() {
    let cart = getCart();
    let count = 0;
    cart.forEach(item => {
        count += item.count;
    })
    cartCount.textContent = count;
    cartCount.style.display = count > 0 ? "inline-block" : "none";
    cartOpen.setAttribute("aria-label", `Cart, ${count} ${count === 1 ?  'item' :  'items'}`);
}

// rendering the cart items
function renderCart() {
    const cart = getCart();
    while (cartList.firstElementChild) {
        cartList.firstElementChild.remove();
    }
    let cartPrice = 0;
    const fragment = document.createDocumentFragment();
    
    cart.forEach(item => {
        const row = cartRowTemplate.content.firstElementChild.cloneNode(true);
        const price = item.price * item.count
        row.dataset.name = item.name;
        row.querySelector(".item-name").textContent = item.name;
        row.querySelector(".item-price").textContent = price + " EGP";
        row.querySelector(".item-qty").textContent = item.count;
        row.querySelector("[data-action='minus']").setAttribute("aria-label", "One less " + item.name);
        row.querySelector("[data-action='plus']").setAttribute("aria-label", "One more " + item.name);
        fragment.append(row);
        cartPrice += price;
    });

    cartList.append(fragment);

    cartEmpty.hidden = cartList.children.length > 0;
    cartClear.disabled = cart.length === 0;
    cartTotal.textContent = cartPrice;
}

// rendering the reservations
function renderBooking() {
    if (!bookingList) return;
    const bookings = getBookings();
    while (bookingList.firstElementChild) {
        bookingList.firstElementChild.remove();
    }
    const fragment = document.createDocumentFragment();

    bookings.forEach(booking => {
        const row = document.createElement("li");
        row.className = "booking-row";
        row.dataset.id = booking.id;

        const info = document.createElement("div");
        const title = document.createElement("h3");

        const time = booking.time.replace('am', ':00 AM').replace('pm', ':00 PM')
        title.className = ("booking-title");
        title.textContent = `${formatDate(booking.date)} at ${time}`;

        const detail = document.createElement("p");
        detail.className = ("booking-detail");
        detail.textContent = `${booking.name}, ${booking.guest} Guest(s), ${booking.seat} seating, ${booking.occasion}`

        const contact = document.createElement("p");
        contact.className = ("booking-detail");
        contact.textContent = `${booking.email} / ${booking.phone}`;

        info.append(title, detail, contact);

        if (booking.comment) {
            const comment = document.createElement("p");
            comment.className = ("booking-detail");
            comment.textContent = `Note: ${booking.comment}`;
            info.append(comment);
        }

        const cancel = document.createElement("button");
        cancel.type = "button";
        cancel.className = ("cancel-btn");
        cancel.dataset.action = "cancel";
        cancel.textContent = "Cancel";

        row.append(info, cancel);
        fragment.append(row);
    });

    bookingList.append(fragment);
    bookingEmpty.hidden = bookingList.children.length > 0;
}

// rendering what needs to be rendered
function render() {
    renderCart();
    renderCartCount();
    renderBooking();
}

// ---------------------------------------------------------------------

if (reserveForm) {
    fields.date.setAttribute("min", todayDate());
}

render();