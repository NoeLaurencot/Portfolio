let form = document.getElementsByTagName("form")[0]; // because there will always be a single form
let requiredInputArr = form.querySelectorAll("[required]");
let formSend = form.querySelector('button');
let emailErrorShowing = false;
const LANG = document.documentElement.lang.slice(0, 2);
const DEFAULT_LANG = "fr";
const ERROR_MESSAGES = {
    invalidEmail: {
        fr: "Entrez une adresse e-mail valide",
        en: "Enter a valid email address"
    },
    emailTooLong: {
        fr: "Adresse e-mail trop longue",
        en: "Email address is too long"
    },
    notEnoughChars: {
        fr: "Pas assez de caractères",
        en: "Not enough characters"
    }
};

for (let input of requiredInputArr) {
    if (input.getAttribute("type") === "email") {
        input.addEventListener("blur", function () {
            updateSendButtonState();

            resCheck = validateInput(input);

            if (resCheck["valid"]) {
                clearError(input);
            } else {
                displayError(input, resCheck["error"]);
            }
        })
    } else {
        input.addEventListener("keyup", function () {
            updateSendButtonState();

            resCheck = validateInput(input);

            if (resCheck["valid"]) {
                clearError(input);
            } else {
                displayError(input, resCheck["error"]);
            }
        });
    }
}

function updateSendButtonState() {
    formSend.toggleAttribute("disabled", !checkIfAllInputsValid());
}

function checkIfAllInputsValid() {
    for (let input of requiredInputArr) {
        if (!validateInput(input)["valid"])
            return false;
    }
    return true;
}

function clearError(input) {
    input.style.borderBottom = "";
    input.style.border = "";
            input.nextElementSibling.innerHTML = "";
}

function displayError(input, error) {
    switch (input.localName) {
        case "input":
            input.style.borderBottom = "solid 2px red";
            input.nextElementSibling.innerHTML = error;
            break;
        case "textarea":
            input.style.border = "solid 2px red";
            input.nextElementSibling.innerHTML = error;
            break;
        default:
            break;
    }
}

function validateInput(inputElement) {
    switch (inputElement.localName) {
        case "input":
            if (inputElement.getAttribute("type") === "email")
                return validateEmail();
            else
                return validateTextInput(inputElement);
            break;
        case "textarea":
            return validateTextInput(inputElement);
            break;
        default:
            return { valid: true };
            break;
    }
}

function validateTextInput(input) {
    if (input.value.trim().length > 0)
        return { valid: true };
    else 
        return { valid: false, error: getErrorMessage("notEnoughChars", LANG) };
}

function validateEmail() { // no argument because only one email input
    const email = (form.querySelector('input[type="email"]').value).trim();

    if (email.length < 3) { // smallest is x@x so 5 characters
        return { valid: false, error: getErrorMessage("invalidEmail", LANG) };
    }

    let splitAtEmail = email.split('@');

    if (splitAtEmail.length !== 2 || splitAtEmail[0].length === 0 || splitAtEmail[1].length === 0) {
        return { valid: false, error: getErrorMessage("invalidEmail", LANG) };
    }

    let local = splitAtEmail[0];
    let domain = splitAtEmail[1];
    let domainLabels = domain.split('.');

    if (!isLengthValid) {
        return { valid: false, error: getErrorMessage("emailTooLong", LANG) };
    }

    // TODO: more checks for domain
    // simple regex checks, not very robust
    if (/^[.]/.test(local) || // Starts with '.'
        /[.]$/.test(local) || // Ends with '.'
        /[^"]*\.\.[^"]*/.test(local)) { // Has unquoted '..'
        return { valid: false, error: getErrorMessage("invalidEmail", LANG) };
    }

    return { valid: true};

    // helper function
    function isLengthValid() {
        if (byteLen(local) > 64 || byteLen(domain) > 255)
            return false;

        for (const label of domainLabels) {
            if (byteLen(label) > 63)
                return false;
        }
        return true;
    }
}

function getErrorMessage(key, lang) {
    let messageBucket = ERROR_MESSAGES[key];
    return messageBucket[lang] || messageBucket[DEFAULT_LANG];
}

function byteLen(str) { // to verify email length follows RFC byte limits
    return new TextEncoder().encode(str).length;
}