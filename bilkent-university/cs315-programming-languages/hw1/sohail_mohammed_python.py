globalVar = "I am defined globally"

def subLevel1():
	print("subLevel1(): " + globalVar) # works since globals are available

	varLevel1 = "I am defined in subLevel1()"

	def subLevel2():

		print("subLevel2(): " + varLevel1) # works since nested function

		varLevel2 = "I am defined in subLevel2()"

		def subLevel3():
		
			print("subLevel3(): " + varLevel1) # works since nested function
			print("subLevel3(): " + varLevel2) # works since nested function
			
			varLevel3 = "I am defined in subLevel3()"
			
			return varLevel3
		
		returnVar = subLevel3()
		
		print("returnVar: " + returnVar) # works since value is returned
		
	subLevel2()

def siblingLevel1():
	
	# Following line generates an error as varLevel1 is in a sibling function
	# print("siblingLevel1(): " + varLevel1)
	print()

subLevel1()
siblingLevel1()

if (1==1):
	print("inside if: " + globalVar)
	x = 999
	print("ID of x inside if: " + str(id(x)))
	
print(x) # x available outside if statement
print("ID of x outside if: " + str(id(x))) # id of x from built-in scope
