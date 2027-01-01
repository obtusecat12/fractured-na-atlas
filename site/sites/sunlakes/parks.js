window.onload = function () {
  var form = document.getElementById('aspnetForm');
  form.onsubmit = function () {
    location.href = form.getElementsByTagName('select')[0].value;
    return false;
  };
};
