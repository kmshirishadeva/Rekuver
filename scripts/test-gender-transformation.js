// Test gender transformation
const testGenderTransformation = () => {
  const testCases = [
    { input: 'male', expected: 'Male' },
    { input: 'female', expected: 'Female' },
    { input: 'other', expected: 'Other' },
    { input: null, expected: null },
    { input: undefined, expected: null }
  ]
  
  console.log('🧪 Testing gender transformation...')
  
  testCases.forEach(({ input, expected }) => {
    const result = input ? input.charAt(0).toUpperCase() + input.slice(1) : null
    const passed = result === expected
    console.log(`${passed ? '✅' : '❌'} "${input}" → "${result}" (expected: "${expected}")`)
  })
}

testGenderTransformation()
