# 🚫 **CRITICAL: NO MOCK/FAKE DATA POLICY**

## **Universal Rule: NEVER Use Mock/Fake Data in Any Project**

### **❌ FORBIDDEN PRACTICES:**
- MockAIClient or any mock API clients in production code
- Hardcoded response arrays with fake data
- Static competitor data like "Competitor A", "Competitor B", "Competitor C"
- Placeholder brand names like "Demo Brand", "Your Brand", "TechFlow Solutions"
- Hardcoded analytics data or metrics
- Fake user activity or workspace data
- Predetermined AI responses that don't reflect real API calls
- Static arrays of fake mentions, responses, or insights

### **✅ ACCEPTABLE ALTERNATIVES:**
- **Empty States**: Show proper empty states when no real data exists
- **Loading States**: Display loading indicators while fetching real data
- **Error Handling**: Show error messages when APIs fail, never fall back to fake data
- **Real API Integration**: Always connect to actual third-party APIs
- **Dynamic Generation**: Generate responses based on real user input and context
- **Placeholder Text**: Generic UI text that doesn't represent fake data

### **🔧 IMPLEMENTATION STANDARDS:**
1. **API Clients**: All AI model integrations must use real API keys and endpoints
2. **Data Sources**: All data must come from real databases, APIs, or user input
3. **Fallbacks**: When APIs fail, show errors or empty states, never mock responses
4. **Testing**: Use real test data or clearly marked test environments
5. **Development**: Use environment variables to switch between dev/prod data sources

### **🚨 RED FLAGS TO AVOID:**
- Any file containing "Mock", "Fake", "Demo", "Sample" in class names
- Hardcoded arrays with business data (competitors, brands, responses)
- Static response templates that don't vary based on real input
- Predetermined metrics that don't reflect actual usage
- Generic placeholder data that could mislead users

### **📋 VERIFICATION CHECKLIST:**
- [ ] All AI models use real API integrations
- [ ] No hardcoded competitor or brand data
- [ ] Analytics reflect real user activity
- [ ] Search results come from actual API responses
- [ ] Dashboard metrics calculated from real data
- [ ] Empty states shown when no data exists
- [ ] Error handling for API failures without fake fallbacks

### **💡 PRINCIPLE:**
**"Real data or no data - never fake data"**

Users must see authentic information or clear indicators when data is unavailable. Fake data destroys trust and creates false expectations about product functionality.

---
**Created:** September 2025  
**Applies to:** All current and future projects  
**Severity:** Critical - Non-negotiable requirement
