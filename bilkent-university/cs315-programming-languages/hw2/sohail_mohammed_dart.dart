void main() {

  // 1. LOCATION OF TESTS

  print("--- 1. LOCATION OF TESTS ---");
    
  // Pre-test loop
  int i, j;

  i = 0;
  
	while (i < 10) { // Runs till i becomes 10
    
    print("Pre-test loop iteration " + i.toString());
    
    i++;
  }

  // Post-test loop (i = 10 at this point)
  do {
    print("Post-test loop iteration " + i.toString()); // Runs once 
since post-test
  }
  while (i < 9); // Post-test condition fails - this should not run

  // end of 1. LOCATION OF TESTS
  
  // 2. LOOP CONTROL MECHANISMS

  print("--- 2. LOOP CONTROL MECHANISMS ---");
  
  i = 0;
  j = 0;

  // OuterLoop
  while (i < 5) {

    if (i == 2) {
      break;
    }

    print("OuterLoop Iteration " + i.toString());

    // InnerLoop
    while (j < 10) {
      
      if (j == 2) {
        j++;
        continue; // Skip iteration when j == 2
      }
      
      if (j == 7) {
        break; // Unconditional exit
      }
      
      print("  InnerLoop Iteration " + j.toString());
      j++;
      
    }

    j = 0;
    i++;
    
  }

  // end of 2. LOOP CONTROL MECHANISMS
  
}

