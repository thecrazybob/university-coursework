# 1. Subprogram overloading

puts "--- 1. Subprogram overloading ---"

# Let's define multiple subprograms with the same name
# but different number of parameters

def iHaveTheSameName() # no params
  puts "I got defined first"
end

def iHaveTheSameName(param1) # 1 param
  puts "I got defined second"
end

def iHaveTheSameName(param1, param2) # 2 params
  puts "I got defined third"
end

def iHaveTheSameName(param1, param2, param3) # 3 params
  puts "I got defined fourth"
end

# iHaveTheSameName() # Error as this definition does not exist according to Ruby
iHaveTheSameName(1, 2, 3)

# 2. Return values

puts "--- 2. Return values ---"

def emptyReturn()
end

puts emptyReturn # empty object is returned

def defaultReturn()
  firstString = "I am the first one to be defined in defaultReturn()"
  secondString = "I am the second one to be defined in defaultReturn()"
end

puts defaultReturn # secondString is returned by default

def returnVars() # Return variables
  
  varString = "I am string"
  varInteger = 1
  varFloat = 1.00000009
  varBool = true
  varHash = {"Index 1" => "Value 1", "Index 2" => "Value 2"}
  varArray = ["Item1", "Item2", "Item3", "Item4"]   

  return varString, varInteger, varFloat, varBool, varHash, varArray

end

puts returnVars()

def onePlusOne()
  1 + 1
end

def returnMethod() # Return a method
  return onePlusOne()
end

returnMethod()

def passMethod(method) # Pass a method as param
  return method
end

puts passMethod(returnMethod())

# 3. Nested subprogram definitions

puts "--- 3. Nested subprogram definitions ---"

def level1Sub()

  puts "I am defined in level1Sub()"
  
  def level2Sub()

    puts "I am defined in level2Sub()"
    
    def level3Sub()
    
    puts "I am defined in level3Sub()"
      
    end

    level3Sub()
    
  end

  level2Sub()
  
end

level1Sub()

# 4. Scope of local variables

puts "--- 4. Scope of local variables ---"

var = "I am globally defined variable"

def scopeOfLocalVars()

  var = "I am a locally defined variable in scopeOfLocalVars"

  puts var

end

puts var # the global var is printed

scopeOfLocalVars() # the local var is printed

# 5. Parameter passing methods

puts "--- 5. Parameter passing methods ---"

def addTwoInt(firstParameter, secondParameter)
  result = firstParameter + secondParameter
  firstParameter = result

  return firstParameter
end

firstInt = 5
secondInt = 5

puts addTwoInt(firstInt, secondInt) # 10

puts firstInt # 5

# 6. Keyword and default parameters

puts "--- 6. Keyword and default parameters ---"

def keywordSub(name: 'John Doe', age: '18', department:)
  puts name + ' ' + age + ' ' + department
end

# keywordSub() # Throws an error since department is a required keyword
keywordSub(name: 'Mohammed Sohail', age: '23', department: 'CS') # Prints Mohammed Sohail 23 CS
keywordSub(department: 'CS') # Prints Mohammed Sohail 23 CS
# keywordSub(name: 'Mohammed Sohail', age: 23, department: 'CS') # Error since age is not string
# keywordSub('Mohammed Sohail', 23) # Error since arguments not named

def defaultParam(param1 = 100, param2 = 100)
  puts param1 + param2 # 200
end

defaultParam();
defaultParam(param1 = 300);

# 7. Closures

puts "--- 7. Closures ---"

# Block closure
def printCars()
  
  # Array of 7 strings
  cars = ["Toyota", "BMW", "Lamborghini", "Ferrari", "Nissan", "Ford", "Tesla"]

  carIndex = 0
  cars.each do |car|
    puts carIndex.to_s + " " + car
    carIndex += 1
  end

end

printCars() # prints cars array with index

# Proc closure
param3 = 9

proc = Proc.new {
  |param1, param2, param3|
  "param1's value is #{param1} \n param2's value is #{param2} \n param3's value is #{param3}\n"
}
  
puts proc.call(1,2,3)
puts proc.call(1,2) # no error

# Lambda closure
multiplyBy5 = lambda {
  |value|
  puts value * 5
}
  
values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
values.each(&multiplyBy5) # 5 to 50 (increment by 5)