<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Strict//EN"
	"http://www.w3.org/TR/xhtml1/DTD/xhtml1-strict.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="en" lang="en">

<head>
	<title>Dice</title>
	<meta http-equiv="content-type" content="text/html;charset=utf-8" />
	<meta name="generator" content="Geany 2.1" />
	<script>
		function rolldice(min, max)
			let errormessage = "Maak de minimumwaarde lager dan de maximumwaarde"
			if min >= max
				let document.getElementById("dicerol") = errormessage
			
			let dicerol = Math.random(10)
			let document.getElementById("dicerol") = dicerol
			console.log(dicerol)
	</script>
</head>


<body>
	<p id="dicerol">x</p>
	<form>
		<input type="number" id="min" min="1" max="98"><br><br>
		<input type="number" id="max" min="2" max="99"><br><br>
		<input type="submit" value="roll">
	</form>
</body>

</html>

