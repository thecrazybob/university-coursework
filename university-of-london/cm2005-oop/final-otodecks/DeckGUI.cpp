/*
  ==============================================================================

    DeckGUI.cpp
    Created: 13 Mar 2020 6:44:48pm
    Author:  matthew

  ==============================================================================
*/

#include "../JuceLibraryCode/JuceHeader.h"
#include "DeckGUI.h"

//==============================================================================
DeckGUI::DeckGUI(DJAudioPlayer* _player,
                AudioFormatManager & 	formatManagerToUse,
                AudioThumbnailCache & 	cacheToUse
           ) : player(_player),
               waveformDisplay(formatManagerToUse, cacheToUse)
{

    // Button color changes
    playButton.setColour(TextButton::buttonColourId, Colours::navy);
    loadButton.setColour(TextButton::buttonColourId, Colours::navy);

    // Slider labels
    volLabel.setText("Volume", dontSendNotification);
    speedLabel.setText("Speed", dontSendNotification);
    posLabel.setText("Position", dontSendNotification);

    // Label justification
    volLabel.setJustificationType(Justification::centred);
    speedLabel.setJustificationType(Justification::centred);
    posLabel.setJustificationType(Justification::centred);

    // Slider color changes
    volSlider.setColour(Slider::thumbColourId, Colour::fromRGB(0, 0, 255));
    speedSlider.setColour(Slider::thumbColourId, Colour::fromRGB(0, 0, 255));
    posSlider.setColour(Slider::thumbColourId, Colour::fromRGB(0, 0, 255));

    // Set slider style
    volSlider.setSliderStyle(Slider::LinearVertical);
    speedSlider.setSliderStyle(Slider::LinearVertical);
    posSlider.setSliderStyle(Slider::LinearVertical);

    // Set slider text box style
    volSlider.setTextBoxStyle(Slider::NoTextBox, false, 0, 0);
    speedSlider.setTextBoxStyle(Slider::NoTextBox, false, 0, 0);
    posSlider.setTextBoxStyle(Slider::NoTextBox, false, 0, 0);

    // Add components to the GUI
    addAndMakeVisible(volLabel);
    addAndMakeVisible(speedLabel);
    addAndMakeVisible(posLabel);

    addAndMakeVisible(playButton);
    addAndMakeVisible(loadButton);

    addAndMakeVisible(volSlider);
    addAndMakeVisible(speedSlider);
    addAndMakeVisible(posSlider);

    addAndMakeVisible(waveformDisplay);

    playButton.addListener(this);
    loadButton.addListener(this);

    volSlider.addListener(this);
    speedSlider.addListener(this);
    posSlider.addListener(this);

    volSlider.setRange(0.0, 1.0);
    speedSlider.setRange(0.0, 100.0);
    posSlider.setRange(0.0, 1.0);

    volSlider.setValue(1.0);

    startTimer(500);

    updatePlayButtonState();

}

DeckGUI::~DeckGUI()
{
    stopTimer();
}

void DeckGUI::paint (Graphics& g)
{
    g.fillAll (Colours::purple);   // clear the background

    g.setColour (Colour::fromRGB(251,41,253)); // pink
    g.drawRect (getLocalBounds(), 1);   // draw an outline around the component
}

void DeckGUI::resized()
{
    double rowH = getHeight() / 9;
    waveformDisplay.setBounds(0, 0, getWidth(), rowH * 3);
    volLabel.setBounds(0, rowH * 3, getWidth() / 3, rowH);
    volSlider.setBounds(0, rowH * 4, getWidth() / 3, rowH * 3);
    speedLabel.setBounds(getWidth() / 3, rowH * 3, getWidth() / 3, rowH);
    speedSlider.setBounds(getWidth() / 3, rowH * 4, getWidth() / 3, rowH * 3);
    posLabel.setBounds(getWidth() * 2 / 3, rowH * 3, getWidth() / 3, rowH);
    posSlider.setBounds(getWidth() * 2 / 3, rowH * 4, getWidth() / 3, rowH * 3);
    playButton.setBounds(0, rowH * 7, getWidth(), rowH);
    loadButton.setBounds(0, rowH * 8, getWidth(), rowH);
}

void DeckGUI::buttonClicked(Button* button)
{
    if (button == &playButton)
    {
        if (!player->isPlaying())
        {
            std::cout << "Play button was clicked " << std::endl;
            player->start();
            playButton.setButtonText("STOP");
        }
        else
        {
            std::cout << "Stop button was clicked " << std::endl;
            player->stop();
            playButton.setButtonText("PLAY");
        }
    }
       if (button == &loadButton)
    {
        auto fileChooserFlags =
        FileBrowserComponent::canSelectFiles;
        fChooser.launchAsync(fileChooserFlags, [this](const FileChooser& chooser)
        {
            player->loadURL(URL{chooser.getResult()});
            // and now the waveformDisplay as well
            waveformDisplay.loadURL(URL{chooser.getResult()});
        });
    }
}

void DeckGUI::sliderValueChanged (Slider *slider)
{
    if (slider == &volSlider)
    {
        player->setGain(slider->getValue());
    }

    if (slider == &speedSlider)
    {
        player->setSpeed(slider->getValue());
    }

    if (slider == &posSlider)
    {
        player->setPositionRelative(slider->getValue());
    }

}

bool DeckGUI::isInterestedInFileDrag (const StringArray &files)
{
  std::cout << "DeckGUI::isInterestedInFileDrag" << std::endl;
  return true;
}

void DeckGUI::filesDropped (const StringArray &files, int x, int y)
{
  std::cout << "DeckGUI::filesDropped" << std::endl;
  if (files.size() == 1)
  {
    player->loadURL(URL{File{files[0]}});
  }
}

void DeckGUI::timerCallback()
{
    waveformDisplay.setPositionRelative(player->getPositionRelative());
    updatePlayButtonState();
}

void DeckGUI::updatePlayButtonState()
{
    bool loaded = player->isTrackLoaded();
    bool playing = player->isPlaying();

    playButton.setEnabled(loaded);
    playButton.setButtonText(playing ? "STOP" : "PLAY");
}
