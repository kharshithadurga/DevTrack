

\# DevTrack Testing Documentation



\## Testing Framework



The backend uses:



\- Jest

\- Supertest

\- MongoDB Memory Server



\## Running Tests



Navigate to the backend directory:



```bash

cd backend

npm install

```



Run the test suite:



```bash

npm test

```



\## Test Coverage Areas



\### Project Tests



\- Project creation and retrieval

\- Project updates and deletion

\- Input validation

\- Invalid MongoDB IDs

\- Related task deletion



\### Task Tests



\- Task creation and retrieval

\- Task updates and deletion

\- Priority and status validation

\- Search and filtering

\- Invalid input handling



\### Application Tests



\- CORS configuration

\- Invalid JSON handling

\- Request payload size limits

\- Unknown route handling



\## Latest Verified Test Results



\- Test suites passed: 3

\- Tests passed: 42

\- Snapshots: 0



These are the results from the latest verified local test run.



