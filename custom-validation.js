document.addEventListener('DOMContentLoaded', function() {
  // Get the Mailchimp form
  const form = document.getElementById('mc-embedded-subscribe-form');
  
  if (!form) return;
  
  // Replace with your Mailchimp action URL (keep the original from your embed code)
  const mailchimpActionUrl = form.getAttribute('action');
  
  // List of common free email domains to block
  const freeEmailDomains = [
    'gmail.com',
    'yahoo.com',
    'hotmail.com',
    'outlook.com',
    'aol.com',
    'icloud.com',
    'protonmail.com',
    'mail.com',
    'zoho.com',
    'yandex.com',
    'gmx.com',
    'gmx.net',
    'live.com'
    // Add more as needed
  ];
  
  // Create container for validation messages if it doesn't exist
  let responseContainer = document.getElementById('mce-responses');
  if (!responseContainer) {
    responseContainer = document.createElement('div');
    responseContainer.id = 'mce-responses';
    responseContainer.className = 'clear';
    form.appendChild(responseContainer);
  }
  
  // Create or get error message container
  let errorResponse = document.getElementById('mce-error-response');
  if (!errorResponse) {
    errorResponse = document.createElement('div');
    errorResponse.id = 'mce-error-response';
    errorResponse.className = 'response';
    errorResponse.style.display = 'none';
    responseContainer.appendChild(errorResponse);
  }
  
  // Create or get success message container
  let successResponse = document.getElementById('mce-success-response');
  if (!successResponse) {
    successResponse = document.createElement('div');
    successResponse.id = 'mce-success-response';
    successResponse.className = 'response';
    successResponse.style.display = 'none';
    responseContainer.appendChild(successResponse);
  }
  
  // Validation function for business email
  function isBusinessEmail(email) {
    const domain = email.split('@')[1].toLowerCase();
    return !freeEmailDomains.includes(domain);
  }
  
  // Show error message
  function showError(message) {
    errorResponse.textContent = message;
    errorResponse.style.display = 'block';
    successResponse.style.display = 'none';
  }
  
  // Show success message
  function showSuccess(message) {
    successResponse.textContent = message;
    successResponse.style.display = 'block';
    errorResponse.style.display = 'none';
  }
  
  // Handle form submission
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Clear previous messages
    errorResponse.style.display = 'none';
    successResponse.style.display = 'none';
    
    // Get all required fields
    const requiredFields = form.querySelectorAll('.required');
    let hasErrors = false;
    
    // Validate all required fields
    requiredFields.forEach(function(field) {
      if (!field.value.trim()) {
        showError(`${field.placeholder || field.name} is required.`);
        hasErrors = true;
      }
    });
    
    if (hasErrors) return;
    
    // Get email field
    const emailField = form.querySelector('input[type="email"], .email');
    if (!emailField) {
      showError('Email field not found.');
      return;
    }
    
    const email = emailField.value.trim();
    
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showError('Please enter a valid email address.');
      return;
    }
    
    // Business email validation
    if (!isBusinessEmail(email)) {
      showError('Please use a business email address rather than a free email provider.');
      return;
    }
    
    // All validation passed, submit to Mailchimp
    submitToMailchimp();
  });
  
  // Function to submit the form to Mailchimp via JSONP
  function submitToMailchimp() {
    // Create a new form data object
    const formData = new FormData(form);
    
    // Convert action URL from POST to POST-JSON
    let jsonUrl = mailchimpActionUrl.replace('/post?', '/post-json?');
    
    // Add callback parameter if it doesn't exist
    if (jsonUrl.indexOf('&c=') === -1) {
      jsonUrl += '&c=?';
    }
    
    // Create URL with form data parameters
    const url = new URL(jsonUrl);
    for (const [key, value] of formData.entries()) {
      url.searchParams.append(key, value);
    }
    
    // Create script element for JSONP request
    const script = document.createElement('script');
    script.src = url.toString();
    
    // Define the callback function in the global scope
    window.mailchimpCallback = function(response) {
      if (response.result === 'success') {
        showSuccess(response.msg);
        form.reset();
      } else {
        // Error might be a mismatch in form fields or other Mailchimp issues
        let message = response.msg;
        // Clean up Mailchimp's error message which often contains HTML
        if (message.includes('<')) {
          const div = document.createElement('div');
          div.innerHTML = message;
          message = div.textContent || div.innerText || 'An error occurred.';
        }
        showError(message);
      }
      
      // Remove the script element
      document.body.removeChild(script);
    };
    
    // Add callback parameter to URL
    script.src = script.src.replace('c=?', 'c=mailchimpCallback');
    
    // Append the script to the document to execute the request
    document.body.appendChild(script);
  }
});
