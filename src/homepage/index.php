<?php
session_start();
require dirname(__DIR__, 2) . '\php\database.php';

try { 
	$conn = dbConnect();
    ensureTables($conn);
} catch (Exception $exception) {
    die('Database fout: ' . htmlspecialchars($exception->getMessage(), ENT_QUOTES, 'UTF-8'));
}

?> 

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
		window.open("../roulette/index.php");
		}
		function openblackjack(){
		window.open("../black_jack/index.php");
		}
		function openslotmachine(){
		window.open("../slot_machine/index.php");
		}
		function opendice(){
		window.open("../dice/index.php");
		}
		function opencoincrash(){
		window.open("../coin_crash/index.php");
		}
		function openmine(){
		window.open("../mine/index.php");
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
	<p>200 </p>
	<img src="../images/homepage/dolarteken.png" id="dolarteken"> 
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
      <li><a href="#bestellingen" class="menu-link">Bestellingen &amp; Facturen</a></li>
      <li><a href="#instellingen" class="menu-link">Accountinstellingen</a></li>
      <li><a href="#hulp" class="menu-link">Klantenservice</a></li>
    </ul>

    <a href="#uitloggen" id="uitlog-knop">Uitloggen</a>
  </nav>
	<div id="divbuttons">	
		<table class="text">
			<tr class="tabelrij">
				<td class="tabelvak"><button onclick="openroulette()"><img src="../images/homepage/roulette.jpg" id="rouletteimage"><br>Roulette</button></td>
				<td class="tabelvak"><button onclick="openblackjack()"><img src="../images/homepage/blackjack.jpg" id="blackjackimage"><br>Blackjack</button></td>
				<td class="tabelvak"><button onclick="openslotmachine()"><img src="../images/homepage/slotmachine.webp" id="slotmachineimage"><br>Slotmachine</button></td>
			</tr>
			<tr class="tabelrij">
				<td class="tabelvak"><button onclick="opendice()"><img src="../images/homepage/dice.jpg" id="diceimage"><br>Dice</button></td>
				<td class="tabelvak"><button onclick="opencoincrash()"><img src="../images/homepage/coincrash.jpg" id="crashimage"><br>CoinCrash</button></td>
				<td class="tabelvak"><button onclick="openmine()"><img src="../images/homepage/mines.jpg" id="mineimage"><br>Mine</button></td>
			</tr>
		</table>
</div>	
</body>

</html>

