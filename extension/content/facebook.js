// Facebook DOM Automation Script
console.log('AQARX Extension: Facebook Automation Script Injected');

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Function to simulate user typing (React-compatible)
function simulateTyping(element, text) {
  element.focus();
  document.execCommand('insertText', false, text);
  element.dispatchEvent(new Event('input', { bubbles: true }));
  element.dispatchEvent(new Event('change', { bubbles: true }));
}

async function executeGroupPost(content) {
  try {
    console.log('AQARX: Starting Group Post...');
    await sleep(3000); // Wait for page to settle

    // 1. Find the "Write something..." button to open the modal
    // Note: Facebook classnames change often. We use aria-labels and text content.
    let composeBtn = null;
    const elements = document.querySelectorAll('div[role="button"]');
    for (const el of elements) {
      if (el.innerText && el.innerText.includes('Write something...')) {
        composeBtn = el;
        break;
      }
    }
    
    if (!composeBtn) {
      // Fallback selector
      composeBtn = document.querySelector('div[aria-label="Write something..."]');
    }

    if (!composeBtn) throw new Error('Could not find the Compose button.');
    
    composeBtn.click();
    console.log('AQARX: Clicked Compose button. Waiting for modal...');
    await sleep(3000);

    // 2. Find the input text area inside the modal
    const textBox = document.querySelector('div[role="textbox"][aria-label*="Create a public post"]');
    if (!textBox) throw new Error('Could not find the text box in the modal.');

    console.log('AQARX: Found textbox. Typing content...');
    simulateTyping(textBox, content);
    await sleep(2000);

    // 3. Find and click the Post button
    let postBtn = null;
    const buttons = document.querySelectorAll('div[role="button"]');
    for (const btn of buttons) {
      if (btn.innerText === 'Post' || (btn.getAttribute('aria-label') && btn.getAttribute('aria-label').includes('Post'))) {
        // Ensure it's active/enabled
        if (btn.getAttribute('aria-disabled') !== 'true') {
          postBtn = btn;
          break;
        }
      }
    }

    if (!postBtn) throw new Error('Could not find the Post button or it is disabled.');

    postBtn.click();
    console.log('AQARX: Clicked Post. Waiting to confirm...');
    await sleep(4000); // wait for upload
    
    return { status: 'SUCCESS' };
  } catch (error) {
    console.error('AQARX Error:', error);
    return { status: 'ERROR', message: error.message };
  }
}

async function executeAutoComment(content) {
  try {
    console.log('AQARX: Starting Auto Comment...');
    await sleep(3000);

    // 1. Find the comment input box
    let commentBox = document.querySelector('div[role="textbox"][aria-label*="Write a comment"]');
    if (!commentBox) {
        // fallback
        commentBox = document.querySelector('div[role="textbox"][aria-label*="Write an answer"]');
    }
    
    if (!commentBox) throw new Error('Could not find the comment text box.');

    console.log('AQARX: Found comment box. Typing content...');
    simulateTyping(commentBox, content);
    await sleep(2000);

    // 2. Simulate pressing Enter
    const enterEvent = new KeyboardEvent('keydown', {
      bubbles: true, cancelable: true, keyCode: 13, key: 'Enter'
    });
    commentBox.dispatchEvent(enterEvent);
    console.log('AQARX: Pressed Enter.');
    
    // Also try to find a send icon/button if enter fails
    const sendBtn = document.querySelector('div[aria-label="Comment"][role="button"]');
    if (sendBtn) sendBtn.click();

    await sleep(3000);
    return { status: 'SUCCESS' };
  } catch (error) {
    console.error('AQARX Error:', error);
    return { status: 'ERROR', message: error.message };
  }
}

async function executeScanGroups() {
  try {
    console.log('AQARX: Starting Group Scan...');
    
    // Facebook loads groups dynamically as you scroll.
    // For a simple scanner, we'll just scroll a few times.
    for (let i = 0; i < 5; i++) {
      window.scrollTo(0, document.body.scrollHeight);
      await sleep(1500);
    }

    const groupsMap = new Map();
    // Look for links that contain "/groups/"
    const links = document.querySelectorAll('a[href*="/groups/"]');
    
    for (const link of links) {
      const url = link.href.split('?')[0]; // Remove tracking params
      // Ignore general group links
      if (url === 'https://www.facebook.com/groups/' || url === 'https://www.facebook.com/groups/joins/') continue;
      
      const name = link.innerText.trim();
      if (name && name !== 'Join' && name !== 'Leave' && name.length > 2) {
        groupsMap.set(url, name);
      }
    }

    const extractedGroups = [];
    groupsMap.forEach((name, url) => {
      extractedGroups.push({ name, url });
    });

    console.log(`AQARX: Scan complete. Found ${extractedGroups.length} groups.`);
    return { status: 'SUCCESS', groups: extractedGroups };
  } catch (error) {
    console.error('AQARX Error:', error);
    return { status: 'ERROR', message: error.message };
  }
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'EXECUTE_GROUP_POST') {
    executeGroupPost(request.content).then(sendResponse);
    return true; // async response
  } 
  else if (request.action === 'EXECUTE_AUTO_COMMENT') {
    executeAutoComment(request.content).then(sendResponse);
    return true;
  }
  else if (request.action === 'EXECUTE_SCAN_GROUPS') {
    executeScanGroups().then(sendResponse);
    return true;
  }
});
