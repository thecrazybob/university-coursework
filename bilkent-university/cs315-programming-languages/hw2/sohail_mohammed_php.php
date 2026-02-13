<?php

  // NOTE: The HTML tags <strong>, <br> need be ignored/removed if 
PHP-CLI is being used

  // 1. LOCATION OF TESTS

  echo("--- 1. LOCATION OF TESTS ---" . "<br>" . PHP_EOL);
    
  // Pre-test loop
  $i = 0;
  
	while ($i < 10) { // Runs till $i becomes 10
    
    echo("Pre-test loop iteration " . $i . "<br>" . PHP_EOL);
    
    $i++;
  }

  // Post-test loop ($i = 10 at this point)
  do {
    echo("Post-test loop iteration " . $i . "<br>" . PHP_EOL); // Runs 
once since post-test
  }
  while ($i < 9); // Post-test condition fails - this should not run

  // end of 1. LOCATION OF TESTS
  
  // 2. LOOP CONTROL MECHANISMS

  echo("--- 2. LOOP CONTROL MECHANISMS ---" . "<br>" . PHP_EOL);
  
  $i = 0;
  $j = 0;

  // OuterLoop
  while ($i < 5) {

    if ($i == 3) {
      break; // Unconditional exit for current loop
    } 
    
    echo("<strong>" . "OuterLoop Iteration " . $i . "</strong>" . 
"<br>" . PHP_EOL);

    // InnerLoop
    while ($j < 10) {
      
      if ($i == 1 && $j == 2) {
        $i++;
        $j++;
        continue 2; // Skip iteration for both loops when $i == 1 and 
$j == 2
      }
      
      if ($i == 1 & $j == 7) {
        break 2; // Unconditional exit for both loops
      }
      
      echo("InnerLoop Iteration " . $j . "<br>" . PHP_EOL);
      $j++;
      
    }

    $j = 0;
    $i++;
    
  }

  // end of 2. LOOP CONTROL MECHANISMS

?>
