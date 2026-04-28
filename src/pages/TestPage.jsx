const TestPage = () => {
  return (
    <div style={{ padding: '20px', backgroundColor: 'lightblue', minHeight: '100vh' }}>
      <h1 style={{ color: 'black', fontSize: '32px' }}>Test Page - If you see this, React is working!</h1>
      <p style={{ color: 'black' }}>This is a simple test page with inline styles.</p>
      <p style={{ color: 'black' }}>Current URL: {window.location.href}</p>
    </div>
  );
};

export default TestPage;
