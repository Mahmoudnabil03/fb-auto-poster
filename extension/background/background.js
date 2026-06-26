// Background Script
let activeCampaign = null;

chrome.runtime.onInstalled.addListener(() => {
  console.log('AQARX Extension Installed');
});

// Helper to send progress back to dashboard
function sendProgressToDashboard(progress, message) {
  // Find the dashboard tab
  chrome.tabs.query({ url: "http://localhost:5173/*" }, (tabs) => {
    if (tabs.length > 0) {
      chrome.tabs.sendMessage(tabs[0].id, {
        type: 'FROM_EXTENSION',
        payload: { action: 'CAMPAIGN_PROGRESS', progress, message }
      });
    }
  });
}

function processNextCampaignItem() {
  if (!activeCampaign || activeCampaign.status !== 'RUNNING') return;

  const { urls, currentIndex, campaignType, delay } = activeCampaign;

  if (currentIndex >= urls.length) {
    // Campaign finished
    chrome.tabs.query({ url: "http://localhost:5173/*" }, (tabs) => {
      if (tabs.length > 0) {
        chrome.tabs.sendMessage(tabs[0].id, {
          type: 'FROM_EXTENSION',
          payload: { action: 'CAMPAIGN_COMPLETE' }
        });
      }
    });
    activeCampaign = null;
    return;
  }

  const url = urls[currentIndex];
  sendProgressToDashboard(Math.round((currentIndex / urls.length) * 100), `Navigating to ${url}...`);

  // Open the target URL in a new tab
  chrome.tabs.create({ url, active: false }, (tab) => {
    activeCampaign.currentTabId = tab.id;
    
    // The content script injected into facebook will send a 'PAGE_LOADED' or similar message
    // but for safety, we wait a few seconds before assuming it's loaded and ready for action.
    setTimeout(() => {
      if (!activeCampaign || activeCampaign.status !== 'RUNNING') return;
      
      const payload = {
         action: campaignType === 'GROUP_POST' ? 'EXECUTE_GROUP_POST' : 'EXECUTE_AUTO_COMMENT',
      };
      
      if (campaignType === 'GROUP_POST') {
         payload.content = activeCampaign.content;
      } else {
         // pick random comment
         const randomIndex = Math.floor(Math.random() * activeCampaign.comments.length);
         payload.content = activeCampaign.comments[randomIndex];
      }

      sendProgressToDashboard(Math.round((currentIndex / urls.length) * 100), `Injecting content on ${url}...`);
      
      chrome.tabs.sendMessage(tab.id, payload, (response) => {
        // After execution, whether success or fail, close tab and schedule next
        const waitTime = (response && response.status === 'SUCCESS') ? delay * 1000 : 5000;
        
        sendProgressToDashboard(Math.round(((currentIndex + 1) / urls.length) * 100), `Finished item. Waiting ${waitTime/1000}s...`);
        
        chrome.tabs.remove(tab.id);
        
        activeCampaign.currentIndex++;
        setTimeout(processNextCampaignItem, waitTime);
      });
    }, 10000); // 10 seconds for Facebook to fully load its complex DOM
  });
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'SCHEDULE_POST') {
    // Legacy support from original codebase
    console.log('Received schedule request:', request.payload);
    sendResponse({ status: 'Schedule Received' });
  } 
  else if (request.type === 'FROM_DASHBOARD') {
    const payload = request.payload;
    if (payload.action === 'START_CAMPAIGN') {
      activeCampaign = {
        status: 'RUNNING',
        campaignType: payload.campaignType,
        urls: payload.urls,
        content: payload.content,
        comments: payload.comments,
        delay: payload.delay,
        currentIndex: 0,
        currentTabId: null
      };
      sendProgressToDashboard(0, 'Initializing Campaign...');
      processNextCampaignItem();
      sendResponse({ status: 'Campaign Started' });
    }
    else if (payload.action === 'START_GROUP_SCAN') {
      // Open the Facebook Groups page to scan
      chrome.tabs.create({ url: 'https://www.facebook.com/groups/joins/', active: false }, (tab) => {
        
        // Notify dashboard we are scanning
        chrome.tabs.query({ url: "http://localhost:5173/*" }, (dashboardTabs) => {
          if (dashboardTabs.length > 0) {
            chrome.tabs.sendMessage(dashboardTabs[0].id, {
              type: 'FROM_EXTENSION',
              payload: { action: 'SCAN_PROGRESS', message: 'Opening Facebook Groups page...' }
            });
          }
        });

        // Wait a bit for page to load, then send scan command
        setTimeout(() => {
          chrome.tabs.sendMessage(tab.id, { action: 'EXECUTE_SCAN_GROUPS' }, (response) => {
            // Send results back to dashboard
            chrome.tabs.query({ url: "http://localhost:5173/*" }, (dashboardTabs) => {
              if (dashboardTabs.length > 0) {
                chrome.tabs.sendMessage(dashboardTabs[0].id, {
                  type: 'FROM_EXTENSION',
                  payload: { 
                    action: 'SCAN_COMPLETE', 
                    groups: response ? response.groups : [] 
                  }
                });
              }
            });
            // Close the scanning tab
            chrome.tabs.remove(tab.id);
          });
        }, 10000); // 10s wait for FB to load
      });
      sendResponse({ status: 'Scan Started' });
    }
    else if (payload.action === 'STOP_CAMPAIGN') {
      if (activeCampaign && activeCampaign.currentTabId) {
        chrome.tabs.remove(activeCampaign.currentTabId).catch(e => console.log(e));
      }
      activeCampaign = null;
      sendResponse({ status: 'Campaign Stopped' });
    }
  }
  return true;
});
