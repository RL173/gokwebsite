<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Strict//EN"
	"http://www.w3.org/TR/xhtml1/DTD/xhtml1-strict.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="en" lang="en">

<head>
	<title>Homepage</title>
	<meta http-equiv="content-type" content="text/html;charset=utf-8" />
	<meta name="generator" content="Geany 2.1" />
	<link rel="stylesheet" href="Homepage.css">
	<script>
		function openroulette(){
		window.open("file:///C:/Users/s182011073001/Documents/GitHub/gokwebsite/src/roulette/index.html");
		}
		function openblackjack(){
		window.open("file:///C:/Users/s182011073001/Documents/GitHub/gokwebsite/src/black_jack/index.html");
		}
		function openslotmachine(){
		window.open("./Documents/GitHub/gokwebsite/src/slot_machine/index.html");
		}
		function opendice(){
		window.open("./Documents/GitHub/gokwebsite/src/dise/index.html");
		}
		function opencoincrash(){
		window.open("./Documents/GitHub/gokwebsite/src/coin_crash/index.html");
		}
		function openmine(){
		window.open("./Documents/GitHub/gokwebsite/src/mine/index.html");
		}
    function wisselMenu() {
      document.getElementById("zijmenu").classList.toggle("geopend");
      document.getElementById("achtergrond-overlay").classList.toggle("actief");
    }
	</script>
</head>

<body>

  <header id="bovenbalk">
    <button id="menu-open-knop" onclick="wisselMenu()">&#9776; Menu</button>
	<p id="coinaantal"></p><img src="../images/dolarteken.jpg width">
  </header>

  <div id="achtergrond-overlay" onclick="wisselMenu()"></div>

  <nav id="zijmenu">
    <button id="menu-sluit-knop" onclick="wisselMenu()">&times;</button>

    <div id="account-sectie">
      <div id="account-profielfoto">JD</div>
      <div id="account-gegevens">
        <h4>Jane Doe</h4>
        <p>jane@voorbeeld.nl</p>
      </div>
    </div>

    <ul id="menu-navigatie">
      <li><a href="#profiel" class="menu-link">Mijn Profiel</a></li>
    </ul>

    <a href="#uitloggen" id="uitlog-knop">Uitloggen</a>
  </nav>

	<table class="text">
		<tr class="tabelrij">
			<td class="tabelvak"><button onclick="openroulette()">Roulette</button></td>
			<td class="tabelvak"><button onclick="openblackjack()">Blackjack</button></td>
			<td class="tabelvak"><button onclick="openslotmachine()">Slotmachine</button></td>
		</tr>
		<tr class="tabelrij">
			<td class="tabelvak"><button onclick="opendice()">Dice</button></td>
			<td class="tabelvak"><button onclick="opencoincrash()">CoinCrash</button></td>
			<td class="tabelvak"><button onclick="openmine()">Mine</button></td>
		</tr>
	</table>
</body>

</html>

